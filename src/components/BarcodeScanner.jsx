import { useEffect, useRef } from "preact/hooks"
import { useSignal } from "@preact/signals"
import { BrowserMultiFormatReader } from "@zxing/browser"
import { Camera } from "lucide-preact"

export function BarcodeScanner({ onDetected }) {
  const videoRef = useRef(null)
  const error = useSignal(null)
  const controlsRef = useRef(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader()

    reader
      .decodeFromVideoDevice(undefined, videoRef.current, (result, err, controls) => {
        controlsRef.current = controls
        if (result) {
          const text = result.getText()
          if (/^\d{13}$/.test(text) || /^\d{10}$/.test(text)) {
            controls?.stop()
            onDetected(text)
          }
        }
      })
      .catch((e) => {
        error.value =
          e.name === "NotAllowedError"
            ? "Camera permission denied"
            : "Camera unavailable"
      })

    return () => {
      controlsRef.current?.stop()
    }
  }, [])

  return (
    <div class="barcode-scanner">
      {error.value ? (
        <div class="barcode-error">
          <Camera size={32} strokeWidth={1} />
          <p>{error.value}</p>
        </div>
      ) : (
        <>
          <video ref={videoRef} class="barcode-video" muted playsinline />
          <div class="barcode-viewfinder" />
        </>
      )}
    </div>
  )
}
