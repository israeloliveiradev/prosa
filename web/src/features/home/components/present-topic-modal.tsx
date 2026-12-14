import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { TactileButton } from "@/components/tactile/tactile-button";
import { TactileIcon } from "@/components/tactile/tactile-icon";
import { tactile } from "@/components/tactile/tokens";

export interface DemoScenarioPreset {
  id: string;
  emoji: string;
  label: string;
  topic: string;
}

const PRESETS: readonly DemoScenarioPreset[] = [
  {
    id: "cafe",
    emoji: "☕",
    label: "Café em Roma",
    topic: "Ordering coffee at a cozy cafe in Rome",
  },
  {
    id: "travel",
    emoji: "✈️",
    label: "Aeroporto & Hotel",
    topic: "Hotel check-in and airport directions",
  },
  {
    id: "interview",
    emoji: "💼",
    label: "Entrevista de TI",
    topic: "Job interview for a technology role",
  },
  {
    id: "cooking",
    emoji: "🍳",
    label: "Cozinha Italiana",
    topic: "Cooking fresh pasta in an Italian market",
  },
  {
    id: "football",
    emoji: "⚽",
    label: "Futebol & Amigos",
    topic: "Watching a football match with friends",
  },
  {
    id: "cinema",
    emoji: "🎬",
    label: "Cinema & Séries",
    topic: "Talking about a favorite movie or series",
  },
];

export function PresentTopicModal({
  visible,
  onClose,
  onSelectTopic,
  onUseDefault,
}: {
  visible: boolean;
  onClose: () => void;
  onSelectTopic: (topic: string) => void;
  onUseDefault: () => void;
}) {
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESETS[0].id);
  const [customText, setCustomText] = useState("");

  const activePreset = PRESETS.find((p) => p.id === selectedPreset) ?? PRESETS[0];
  const resolvedTopic = customText.trim().length > 0 ? customText.trim() : activePreset.topic;

  function handleConfirm() {
    if (!resolvedTopic) return;
    onSelectTopic(resolvedTopic);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        testID="present-topic-backdrop"
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: "rgba(17, 28, 45, 0.62)",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <Pressable
          testID="present-topic-modal"
          onPress={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 560,
            maxHeight: "92%",
            backgroundColor: tactile.bg,
            borderRadius: 22,
            borderWidth: 2,
            borderColor: tactile.borderStrong,
            paddingHorizontal: 22,
            paddingTop: 20,
            paddingBottom: 18,
            shadowColor: "#111C2D",
            shadowOpacity: 0.28,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 12 },
          }}
        >
          <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 10, paddingHorizontal: 2 }} showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <View
                  style={{
                    alignSelf: "flex-start",
                    paddingHorizontal: 10,
                    paddingVertical: 3,
                    borderRadius: 999,
                    backgroundColor: "#E6F4F1",
                    borderWidth: 1,
                    borderColor: "#99D5C9",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: tactile.font,
                      fontSize: 10.5,
                      fontWeight: "800",
                      letterSpacing: 0.8,
                      textTransform: "uppercase",
                      color: tactile.primaryInk,
                    }}
                  >
                    ✨ Personalizar sessão ao vivo
                  </Text>
                </View>

                <Text
                  accessibilityRole="header"
                  style={{
                    fontFamily: tactile.serif,
                    fontSize: 25,
                    lineHeight: 30,
                    fontWeight: "600",
                    color: tactile.ink,
                  }}
                >
                  Sobre o que você quer estudar hoje?
                </Text>

                <Text style={{ fontFamily: tactile.font, fontSize: 13.5, lineHeight: 19, color: tactile.muted }}>
                  Escolha um cenário pronto ou digite qualquer tema sugerido na hora para a IA gerar história, vocabulário e diário sob medida.
                </Text>
              </View>

              <Pressable
                accessibilityLabel="Fechar"
                onPress={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: tactile.surface,
                  borderWidth: 1.5,
                  borderColor: tactile.border,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontFamily: tactile.font, fontSize: 15, fontWeight: "800", color: tactile.muted }}>✕</Text>
              </Pressable>
            </View>

            <View style={{ gap: 7 }}>
              <Text style={{ fontFamily: tactile.font, fontSize: 11.5, fontWeight: "800", color: tactile.body, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Cenários rápidos (1 clique)
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {PRESETS.map((preset) => {
                  const active = customText.trim().length === 0 && selectedPreset === preset.id;
                  return (
                    <Pressable
                      key={preset.id}
                      testID={`present-preset-${preset.id}`}
                      onPress={() => {
                        setSelectedPreset(preset.id);
                        setCustomText("");
                      }}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 11,
                        backgroundColor: active ? tactile.primary : tactile.surface,
                        borderWidth: 1.5,
                        borderColor: active ? tactile.primaryInk : tactile.borderStrong,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: tactile.font,
                          fontSize: 13,
                          fontWeight: "700",
                          color: active ? "#FFFFFF" : tactile.ink,
                        }}
                      >
                        {`${preset.emoji} ${preset.label}`}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ gap: 5 }}>
              <Text style={{ fontFamily: tactile.font, fontSize: 11.5, fontWeight: "800", color: tactile.body, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Ou digite qualquer tema livre
              </Text>
              <TextInput
                testID="present-topic-input"
                value={customText}
                onChangeText={setCustomText}
                placeholder="Ex.: Fórmula 1 em Interlagos, Viagem ao Japão, Café em Paris..."
                placeholderTextColor={tactile.faint}
                onSubmitEditing={handleConfirm}
                style={{
                  backgroundColor: tactile.surface,
                  borderWidth: 2,
                  borderColor: customText.trim().length > 0 ? tactile.primary : tactile.borderStrong,
                  borderRadius: 13,
                  paddingHorizontal: 13,
                  paddingVertical: 10,
                  fontFamily: tactile.font,
                  fontSize: 14.5,
                  color: tactile.ink,
                }}
              />
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4, paddingBottom: 8 }}>
              <View style={{ flex: 1, minWidth: 195 }}>
                <TactileButton
                  testID="present-topic-confirm"
                  label="Gerar lição com a IA"
                  variant="primary"
                  size="md"
                  fullWidth
                  onPress={handleConfirm}
                  icon={<TactileIcon name="play" size={16} color="#FFFFFF" fill="#FFFFFF" />}
                />
              </View>
              <View style={{ minWidth: 175 }}>
                <TactileButton
                  testID="present-topic-default"
                  label="Usar padrão da conta"
                  variant="secondary"
                  size="md"
                  fullWidth
                  onPress={onUseDefault}
                />
              </View>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
