(() => {
  let unregister;

  const plugin = {
    onLoad() {
      const registerCommand = bunny?.api?.commands?.registerCommand ?? vendetta?.commands?.registerCommand;
      const RestAPI = bunny.metro.findByProps("put", "get", "post");
      const SelectedChannelStore = bunny.metro.findByProps("getVoiceChannelId");
      const showToast = bunny?.ui?.toasts?.showToast ?? vendetta?.ui?.toasts?.showToast;

      unregister = registerCommand({
        name: "vcstatus",
        displayName: "vcstatus",
        description: "Set or clear your current voice channel status",
        displayDescription: "Set or clear your current voice channel status",
        options: [
          {
            name: "text",
            displayName: "text",
            description: "Status text (max 500 chars, leave blank to clear)",
            displayDescription: "Status text (max 500 chars, leave blank to clear)",
            type: 3,
            required: false
          }
        ],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: async (args) => {
          try {
            const channelId = SelectedChannelStore?.getVoiceChannelId?.();
            if (!channelId) {
              showToast?.("Join a voice channel first!");
              return;
            }

            const raw = args?.find((a) => a.name === "text")?.value ?? "";
            const status = String(raw).slice(0, 500);

            await RestAPI.put({
              url: `/channels/${channelId}/voice-status`,
              body: { status }
            });

            showToast?.(status ? "VC status updated!" : "VC status cleared!");
          } catch (e) {
            showToast?.(e?.body?.message || e?.message || "Failed to update VC status");
          }
        }
      });
    },
    onUnload() {
      if (typeof unregister === "function") {
        unregister();
      }
    }
  };

  if (typeof exports !== "undefined") exports.default = plugin;
  return { default: plugin };
})();
