(() => {
  const sdk = globalThis.bunny ?? globalThis.vendetta;
  const RestAPI = sdk.metro.findByProps("put", "get", "post");
  const SelectedChannelStore = sdk.metro.findByProps("getVoiceChannelId");
  const MessageActions = sdk.metro.findByProps("sendMessage", "editMessage");

  let unpatch;

  const updateStatus = async (rawText) => {
    try {
      const id = SelectedChannelStore?.getVoiceChannelId?.();
      if (!id) {
        sdk.ui?.toasts?.showToast?.("Join a VC first!");
        return;
      }
      const status = String(rawText ?? "").trim().slice(0, 500);
      await RestAPI.put({
        url: `/channels/${id}/voice-status`,
        body: { status }
      });
      sdk.ui?.toasts?.showToast?.(status ? "VC status updated!" : "VC status cleared!");
    } catch (e) {
      sdk.ui?.toasts?.showToast?.(e?.body?.message || e?.message || "Failed to update VC status");
    }
  };

  const openModal = () => {
    if (sdk.ui?.alerts?.showInputAlert) {
      sdk.ui.alerts.showInputAlert({
        title: "Set VC Status",
        placeholder: "Type status (leave blank to clear)...",
        confirmText: "Save",
        cancelText: "Cancel",
        onConfirm: (val) => updateStatus(val)
      });
    } else {
      sdk.ui?.toasts?.showToast?.("Use !vcstatus <text> in any chat!");
    }
  };

  const plugin = {
    onLoad() {
      if (MessageActions && sdk.patcher?.instead) {
        unpatch = sdk.patcher.instead("sendMessage", MessageActions, (args, orig) => {
          const content = args?.[1]?.content;
          if (typeof content === "string" && /^!vcstatus(?:\s|$)/i.test(content.trim())) {
            const statusText = content.trim().replace(/^!vcstatus\s*/i, "");
            updateStatus(statusText);
            return; // blocks message from actually sending to chat
          }
          return orig.apply(this, args);
        });
      }
    },
    onUnload() {
      if (typeof unpatch === "function") unpatch();
    },
    settings: () => {
      openModal();
      return null;
    }
  };

  if (typeof exports !== "undefined") exports.default = plugin;
  return { default: plugin };
})();
