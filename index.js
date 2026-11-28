(() => {
  const sdk = globalThis.bunny ?? globalThis.vendetta;
  let unreg;

  const plugin = {
    onLoad() {
      const RestAPI = sdk.metro.findByProps("put", "get", "post");
      const SelectedChannelStore = sdk.metro.findByProps("getVoiceChannelId");

      unreg = sdk.commands.registerCommand({
        name: "vcstatus",
        displayName: "vcstatus",
        description: "Set or clear VC status",
        displayDescription: "Set or clear VC status",
        options: [
          {
            name: "text",
            displayName: "text",
            description: "Status text (blank to clear)",
            displayDescription: "Status text (blank to clear)",
            type: 3,
            required: false
          }
        ],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: async (args) => {
          try {
            const id = SelectedChannelStore?.getVoiceChannelId?.();
            if (!id) {
              sdk.ui?.toasts?.showToast?.("Join a VC first!");
              return;
            }
            const text = String(args?.find((a) => a.name === "text")?.value ?? "").slice(0, 500);
            await RestAPI.put({
              url: `/channels/${id}/voice-status`,
              body: { status: text }
            });
            sdk.ui?.toasts?.showToast?.(text ? "VC status updated!" : "VC status cleared!");
          } catch (e) {
            sdk.ui?.toasts?.showToast?.(e?.body?.message || e?.message || "Error updating status");
          }
        }
      });
    },
    onUnload() {
      if (typeof unreg === "function") unreg();
    }
  };

  if (typeof exports !== "undefined") exports.default = plugin;
  return { default: plugin };
})();
