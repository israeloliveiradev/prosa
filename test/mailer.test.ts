import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Mailer, mailChannels, resolveMailChannel, type MailChannelEnv, type MailerEnv } from "../src/services/mailer.ts";

const empty: MailChannelEnv = {
  MAILJET_API_KEY: "",
  MAILJET_API_SECRET: "",
  RESEND_API_KEY: "",
  BREVO_API_KEY: "",
  SMTP_HOST: "",
};

describe("mail channel", () => {
  it("prefers Mailjet over Mailpit and the other APIs", () => {
    assert.equal(
      resolveMailChannel({
        ...empty,
        MAILJET_API_KEY: "key",
        MAILJET_API_SECRET: "secret",
        RESEND_API_KEY: "re_test",
        SMTP_HOST: "mailpit",
      }),
      "mailjet",
    );
  });

  it("uses Resend when Mailjet is incomplete", () => {
    assert.equal(
      resolveMailChannel({ ...empty, MAILJET_API_KEY: "key", RESEND_API_KEY: "re_test", SMTP_HOST: "mailpit" }),
      "resend",
    );
  });

  it("uses Brevo when Resend is empty", () => {
    assert.equal(resolveMailChannel({ ...empty, BREVO_API_KEY: "xkeysib-test", SMTP_HOST: "mailpit" }), "brevo");
  });

  it("falls back to SMTP when no API key is set", () => {
    assert.equal(resolveMailChannel({ ...empty, SMTP_HOST: "mailpit" }), "smtp");
    assert.equal(resolveMailChannel(empty), "none");
  });
});

describe("mail delivery", () => {
  const base: MailerEnv = {
    ...empty,
    MAIL_FROM: "Prosa <prosa@local.test>",
    SMTP_PORT: 1025,
    MAIL_INBOX_URL: "",
  };
  const letter = { to: "aluno@exemplo.com", subject: "Seu código", text: "123456" };

  function harness(env: MailerEnv, status: number, body = "") {
    const smtpCalls: string[] = [];
    const warnings: Array<Record<string, unknown>> = [];
    const mailer = new Mailer(env, {
      fetch: async () => new Response(body, { status }),
      smtp: async (input) => {
        smtpCalls.push(input.host);
        return true;
      },
      warn: (detail) => warnings.push(detail),
    });
    return { mailer, smtpCalls, warnings };
  }

  it("lists every configured channel in order", () => {
    assert.deepEqual(
      mailChannels({ ...empty, MAILJET_API_KEY: "k", MAILJET_API_SECRET: "s", BREVO_API_KEY: "b", SMTP_HOST: "mailpit" }),
      ["mailjet", "brevo", "smtp"],
    );
  });

  it("falls back to Mailpit when Mailjet is over its daily quota", async () => {
    const { mailer, smtpCalls, warnings } = harness(
      { ...base, MAILJET_API_KEY: "k", MAILJET_API_SECRET: "s", SMTP_HOST: "mailpit" },
      429,
      JSON.stringify({ StatusCode: 429, ErrorMessage: "Daily sending limit exceeded." }),
    );
    assert.equal(await mailer.deliver(letter), "smtp");
    assert.deepEqual(smtpCalls, ["mailpit"]);
    assert.deepEqual(warnings, [{ channel: "mailjet", status: 429, reason: "Daily sending limit exceeded." }]);
    assert.equal(mailer.inboxUrl(), "http://localhost:8025");
  });

  it("mirrors to the test inbox only, never to a real SMTP server", async () => {
    const dev = harness({ ...base, MAILJET_API_KEY: "k", MAILJET_API_SECRET: "s", SMTP_HOST: "mailpit" }, 200);
    assert.equal(await dev.mailer.deliver(letter), "mailjet");
    assert.deepEqual(dev.smtpCalls, ["mailpit"]);

    const prod = harness({ ...base, MAILJET_API_KEY: "k", MAILJET_API_SECRET: "s", SMTP_HOST: "smtp.exemplo.com" }, 200);
    assert.equal(await prod.mailer.deliver(letter), "mailjet");
    assert.deepEqual(prod.smtpCalls, []);
    assert.equal(prod.mailer.inboxUrl(), null);
  });

  it("reports failure when no channel accepts, without logging the recipient", async () => {
    const { mailer, warnings } = harness(
      { ...base, RESEND_API_KEY: "re_test" },
      422,
      JSON.stringify({ message: "Invalid `to` field: aluno@exemplo.com" }),
    );
    assert.equal(await mailer.send(letter), false);
    assert.equal(warnings.length, 1);
    assert.doesNotMatch(String(warnings[0]?.reason), /aluno@exemplo\.com/);
  });
});
