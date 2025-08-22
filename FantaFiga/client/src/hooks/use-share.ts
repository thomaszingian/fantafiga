import { useState, useEffect } from "react";

export function useShare() {
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    // Get the current URL for sharing
    const url = window.location.href;
    setShareUrl(url);
  }, []);

  const shareNative = async (): Promise<boolean> => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "FANTA FIGA - Join the Game!",
          text: "Join our scoring game room",
          url: shareUrl,
        });
        return true;
      } catch (error) {
        // User cancelled or share failed
        return false;
      }
    }
    return false;
  };

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "absolute";
        textArea.style.left = "-999999px";
        document.body.prepend(textArea);
        textArea.select();
        const success = document.execCommand("copy");
        textArea.remove();
        return success;
      }
    } catch (error) {
      return false;
    }
  };

  return {
    shareUrl,
    shareNative,
    copyToClipboard,
  };
}
