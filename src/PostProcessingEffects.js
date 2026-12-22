import { EffectComposer, Bloom, HueSaturation, Vignette, SMAA, TiltShift2 } from '@react-three/postprocessing'

export default function PostProcessingEffects({ isMobile }) {
  if (isMobile) {
    return (
      <EffectComposer disableNormalPass multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.92} intensity={0.8} luminanceSmoothing={0.1} />
        <Vignette darkness={0.55} offset={0.38} />
      </EffectComposer>
    )
  }

  return (
    <EffectComposer disableNormalPass multisampling={0}>
      <SMAA />
      <TiltShift2 blur={0.1} />
      <Bloom mipmapBlur luminanceThreshold={0.92} intensity={0.9} luminanceSmoothing={0.08} />
      <HueSaturation hue={0.06} saturation={0.15} />
      <Vignette darkness={0.58} offset={0.4} />
    </EffectComposer>
  )
}
