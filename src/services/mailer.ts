import type { Env } from "../config.js";
import { smtpEnvelopeAddress } from "../security/smtp-address.js";
import { sendSmtp } from "./smtp.js";

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export type MailChannel = "mailjet" | "resend" | "brevo" | "smtp" | "none";
type LiveChannel = Exclude<MailChannel, "none">;

export type MailChannelEnv = Pick<
  Env,
  "MAILJET_API_KEY" | "MAILJET_API_SECRET" | "RESEND_API_KEY" | "BREVO_API_KEY" | "SMTP_HOST"
>;

export type MailerEnv = MailChannelEnv & Pick<Env, "MAIL_FROM" | "SMTP_PORT" | "MAIL_INBOX_URL">;

/** Canais configurados, na ordem de preferência. O envio tenta um por um até algum aceitar. */
export function mailChannels(env: MailChannelEnv): LiveChannel[] {
  const channels: LiveChannel[] = [];
  if (env.MAILJET_API_KEY.trim() && env.MAILJET_API_SECRET.trim()) {
    channels.push("mailjet");
  }
  if (env.RESEND_API_KEY.trim()) {
    channels.push("resend");
  }
  if (env.BREVO_API_KEY.trim()) {
    channels.push("brevo");
  }
  if (env.SMTP_HOST.trim()) {
    channels.push("smtp");
  }
  return channels;
}

export function resolveMailChannel(env: MailChannelEnv): MailChannel {
  return mailChannels(env)[0] ?? "none";
}

function senderName(from: string): string {
  const match = from.match(/^(.*)<[^>]+>$/);
  const name = match?.[1]?.replace(/^"|"$/g, "").trim();
  return name || "Prosa";
}

/** Motivo curto da recusa, sem endereços: o log não pode carregar destinatário nem código. */
function refusalReason(body: string): string {
  let reason = body;
  try {
    const parsed = JSON.parse(body) as {
      ErrorMessage?: string;
      message?: string;
      Messages?: Array<{ Errors?: Array<{ ErrorMessage?: string }> }>;
    };
    reason = parsed.ErrorMessage ?? parsed.Messages?.[0]?.Errors?.[0]?.ErrorMessage ?? parsed.message ?? body;
  } catch {
    // Corpo não-JSON: fica o texto cru, cortado e sem endereços.
  }
  return reason.replace(/[^\s"'<>]+@[^\s"'<>]+/g, "<email>").slice(0, 200);
}

interface Attempt {
  ok: boolean;
  status?: number;
  reason?: string;
}

export interface MailerDeps {
  fetch: typeof fetch;
  smtp: typeof sendSmtp;
  warn: (detail: Record<string, unknown>, message: string) => void;
}

export class Mailer {
  private readonly deps: MailerDeps;

  constructor(
    private readonly env: MailerEnv,
    deps: Partial<MailerDeps> = {},
  ) {
    this.deps = {
      fetch: deps.fetch ?? ((input, init) => fetch(input, init)),
      smtp: deps.smtp ?? sendSmtp,
      warn: deps.warn ?? (() => {}),
    };
  }

  configured(): boolean {
    return mailChannels(this.env).length > 0;
  }

  /**
   * Caixa de teste local (Mailpit). Em desenvolvimento todo e-mail cai nela: como cópia quando
   * a API de e-mail entrega, e como entrega de fato quando a API recusa (cota, chave inválida).
   */
  inboxUrl(): string | null {
    const host = this.env.SMTP_HOST.trim();
    if (!host) {
      return null;
    }
    if (host === "mailpit") {
      return "http://localhost:8025";
    }
    return this.env.MAIL_INBOX_URL.trim() || null;
  }

  async send(message: MailMessage): Promise<boolean> {
    return (await this.deliver(message)) !== null;
  }

  /** Tenta os canais em ordem e devolve o que entregou, ou null se nenhum aceitou. */
  async deliver(message: MailMessage): Promise<LiveChannel | null> {
    const from = this.env.MAIL_FROM.includes("@") ? this.env.MAIL_FROM : "Prosa <prosa@local.test>";
    for (const channel of mailChannels(this.env)) {
      const attempt = await this.attempt(channel, from, message);
      if (attempt.ok) {
        if (channel !== "smtp" && this.inboxUrl()) {
          // Cópia na caixa de teste para quem desenvolve ver o código na hora.
          await this.smtp(from, message).catch(() => false);
        }
        return channel;
      }
      this.deps.warn({ channel, status: attempt.status, reason: attempt.reason }, "mail channel refused the letter");
    }
    return null;
  }

  private async attempt(channel: LiveChannel, from: string, message: MailMessage): Promise<Attempt> {
    try {
      if (channel === "smtp") {
        return { ok: await this.smtp(from, message) };
      }
      const response = await this.deps.fetch(...this.request(channel, from, message));
      if (response.ok) {
        return { ok: true };
      }
      return { ok: false, status: response.status, reason: refusalReason(await response.text().catch(() => "")) };
    } catch (error) {
      return { ok: false, reason: refusalReason(error instanceof Error ? error.message : String(error)) };
    }
  }

  private smtp(from: string, message: MailMessage): Promise<boolean> {
    return this.deps.smtp({
      host: this.env.SMTP_HOST,
      port: this.env.SMTP_PORT,
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }

  private request(channel: Exclude<LiveChannel, "smtp">, from: string, message: MailMessage): [string, RequestInit] {
    const html = message.html ?? message.text;
    if (channel === "mailjet") {
      const token = Buffer.from(`${this.env.MAILJET_API_KEY}:${this.env.MAILJET_API_SECRET}`).toString("base64");
      return [
        "https://api.mailjet.com/v3.1/send",
        {
          method: "POST",
          headers: { Authorization: `Basic ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            Messages: [
              {
                From: { Email: smtpEnvelopeAddress(from), Name: senderName(from) },
                To: [{ Email: smtpEnvelopeAddress(message.to) }],
                Subject: message.subject,
                TextPart: message.text,
                HTMLPart: html,
              },
            ],
          }),
        },
      ];
    }
    if (channel === "resend") {
      return [
        "https://api.resend.com/emails",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${this.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text, html }),
        },
      ];
    }
    return [
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: { "api-key": this.env.BREVO_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: { email: smtpEnvelopeAddress(from), name: senderName(from) },
          to: [{ email: smtpEnvelopeAddress(message.to) }],
          subject: message.subject,
          textContent: message.text,
          htmlContent: html,
        }),
      },
    ];
  }
}
