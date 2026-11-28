(() => {
  let unreg;
  return {
    onLoad() {
      const { registerCommand } = bunny.commands;
      const { findByProps } = bunny.metro;
      const { showToast } = bunny.ui.toasts;
      const { getAssetIDByName } = bunny.ui.assets;
      const RestAPI = findByProps("put", "get", "post");
      const SelectedChannelStore = findByProps("getVoiceChannelId");

      unreg = registerCommand({
        name: "vcstatus",
        displayName: "vcstatus",
        description: "Set or clear VC status",
        displayDescription: "Set or clear VC status",
        options: [{
          name: "text",
          displayName: "text",
          description: "Status text (blank to clear)",
          displayDescription: "Status text (blank to clear)",
          type: 3,
          required: false
        }],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: async (args) => {
          const id = SelectedChannelStore?.getVoiceChannelId?.();
          if (!id) return showToast("Join a VC first!", getAssetIDByName("Small"));
          const text = String(args?.find(a => a.name === "text")?.value ?? "").slice(0, 500);
          await RestAPI.put({ url: `/channels/${id}/voice-status`, body: { status: text } });
          showToast(text ? "VC status updated!" : "VC status cleared!", getAssetIDByName("Check"));
        }
      });
    },
    onUnload() { if (unreg) unreg(); }
  };
})();
