import { useEffect, useRef } from "preact/hooks"
import { useSignal } from "@preact/signals"
import { Camera } from "lucide-preact"

const supported =
  typeof window !== "undefined" && "BarcodeDetector" in window

export function BarcodeScanner({ onDetected }) {
  const videoRef = useRef(null)
  const error = useSignal(null)

  useEffect(() => {
    if (!supported) {
      error.value = "Barcode scanning not supported in this browser"
      return
    }

    let stream
    let rafId
    let done = false

    const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8"] })

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })
        if (done) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        scan()
      } catch (e) {
        if (!done) {
          error.value =
            e.name === "NotAllowedError"
              ? "Camera permission denied"
              : "Camera unavailable"
        }
      }
    }

    async function scan() {
      if (done || !videoRef.current) return
      try {
        const barcodes = await detector.detect(videoRef.current)
        for (const b of barcodes) {
          if (/^\d{8}$|^\d{13}$/.test(b.rawValue)) {
            done = true
            stream?.getTracks().forEach((t) => t.stop())
            onDetected(b.rawValue)
            return
          }
        }
      } catch {
        // frame not ready yet
      }
      rafId = requestAnimationFrame(scan)
    }

    start()

    return () => {
      done = true
      cancelAnimationFrame(rafId)
      stream?.getTracks().forEach((t) => t.stop())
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
