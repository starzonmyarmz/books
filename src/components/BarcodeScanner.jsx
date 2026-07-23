import { useEffect, useRef } from "preact/hooks"
import { useSignal } from "@preact/signals"
import { BrowserMultiFormatReader } from "@zxing/browser"
import { DecodeHintType, BarcodeFormat } from "@zxing/library"
import { Camera } from "lucide-preact"

const EAN13_HINTS = new Map([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]]])

export function BarcodeScanner({ onDetected }) {
  const videoRef = useRef(null)
  const error = useSignal(null)
  const controlsRef = useRef(null)
  const lastDetected = useRef(null)
  const confirmTimer = useRef(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader(EAN13_HINTS)

    reader
      .decodeFromVideoDevice(undefined, videoRef.current, (result, err, controls) => {
        controlsRef.current = controls
        if (result) {
          const text = result.getText()
          if (/^\d{13}$/.test(text)) {
            // Require the same value twice in a row to reduce misreads
            if (lastDetected.current === text) {
              clearTimeout(confirmTimer.current)
              controls?.stop()
              onDetected(text)
            } else {
              lastDetected.current = text
              clearTimeout(confirmTimer.current)
              // Reset if a different value comes in within 2s
              confirmTimer.current = setTimeout(() => {
                lastDetected.current = null
              }, 2000)
            }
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
      clearTimeout(confirmTimer.current)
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
