export declare function shouldSubmitComposerKey(event: {
    key: string;
    shiftKey: boolean;
    isComposing: boolean;
    keyCode: number;
}, value: string): boolean;
export declare function getStreamLabels(locale?: string): {
    readonly user: "User";
    readonly assistant: "Assistant";
    readonly system: "System";
    readonly streaming: "Streaming";
    readonly running: "Running";
    readonly done: "Done";
    readonly error: "Error";
    readonly log: "Conversation";
    readonly tools: "Tool activity";
    readonly input: "Message";
    readonly send: "Send";
    readonly stop: "Stop";
} | {
    readonly user: "Usuario";
    readonly assistant: "Asistente";
    readonly system: "Sistema";
    readonly streaming: "En curso";
    readonly running: "En ejecución";
    readonly done: "Listo";
    readonly error: "Error";
    readonly log: "Conversación";
    readonly tools: "Actividad de herramientas";
    readonly input: "Mensaje";
    readonly send: "Enviar";
    readonly stop: "Detener";
};
//# sourceMappingURL=stream.d.ts.map