(() => {
  const { registerCommand } = bunny.commands;
  const { findByProps } = bunny.metro;
  const { showToast } = bunny.ui.toasts;
  const { getAssetIDByName } = bunny.ui.assets;

  let unregister;

  return {
    onLoad() {
      const RestAPI = findByProps("put", "get", "post");
      const SelectedChannelStore = findByProps("getVoiceChannelId");

      unregister = registerCommand({
        name: "vcstatus",
        displayName: "vcstatus",
        description: "Set or clear the status of your current voice channel (leave empty to clear)",
        displayDescription: "Set or clear the status of your current voice channel (leave empty to clear)",
        options: [
          {
            name: "text",
            displayName: "text",
            description: "Status text (max 500 chars, leave blank to clear)",
            displayDescription: "Status text (max 500 chars, leave blank to clear)",
            type: 3, // STRING option type
            required: false
          }
        ],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: async (args, ctx) => {
          try {
            const channelId = SelectedChannelStore?.getVoiceChannelId?.();
            if (!channelId) {
              showToast("Join a voice channel first!", getAssetIDByName("Small"));
              return;
            }

            const rawText = args?.find((a) => a.name === "text")?.value ?? "";
            const statusText = String(rawText).slice(0, 500);

            await RestAPI.put({
              url: `/channels/${channelId}/voice-status`,
              body: { status: statusText }
            });

            showToast(
              statusText ? "VC status updated!" : "VC status cleared!",
              getAssetIDByName("Check")
            );
          } catch (err) {
            const msg = err?.body?.message || err?.message || "Failed to update VC status";
            showToast(msg, getAssetIDByName("Small"));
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
})();
