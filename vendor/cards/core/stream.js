export function shouldSubmitComposerKey(event, value) {
    return event.key === "Enter" && !event.shiftKey && !event.isComposing &&
        event.keyCode !== 229 && value.trim().length > 0;
}
const streamLabels = {
    en: {
        user: "User", assistant: "Assistant", system: "System",
        streaming: "Streaming", running: "Running", done: "Done", error: "Error",
        log: "Conversation", tools: "Tool activity", input: "Message",
        send: "Send", stop: "Stop",
    },
    es: {
        user: "Usuario", assistant: "Asistente", system: "Sistema",
        streaming: "En curso", running: "En ejecución", done: "Listo", error: "Error",
        log: "Conversación", tools: "Actividad de herramientas", input: "Mensaje",
        send: "Enviar", stop: "Detener",
    },
};
export function getStreamLabels(locale) {
    return streamLabels[locale?.trim().toLowerCase().startsWith("es") ? "es" : "en"];
}
//# sourceMappingURL=stream.js.map