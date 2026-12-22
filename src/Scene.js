import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { asset } from './photosData'

export default function SceneSetup({ isMobile, paused }) {
  const lightformers = (
    <group rotation={[0, 0, 1]}>
      <Lightformer
        form="circle"
        intensity={2.8}
        position={[0, 10, -10]}
        scale={20}
        color="#fff0cc"
        onUpdate={(self) => self.lookAt(0, 0, 0)}
      />
      <Lightformer
        intensity={1.1}
        color="#d4ecff"
        onUpdate={(self) => self.lookAt(0, 0, 0)}
        position={[-5, 1, -1]}
        rotation-y={Math.PI / 2}
        scale={[50, 10, 1]}
      />
      <Lightformer
        intensity={0.45}
        color="#ffd79a"
        onUpdate={(self) => self.lookAt(0, 0, 0)}
        position={[10, 1, 0]}
        rotation-y={-Math.PI / 2}
        scale={[50, 10, 1]}
      />
    </group>
  )

  return (
    <>
      <color
        attach="background"
        args={['#071a2b']}
      />
      <ambientLight intensity={isMobile ? 2.6 : 5.2} />
      <hemisphereLight args={['#dff3ff', '#1b2838', isMobile ? 1.8 : 0.8]} />
      <directionalLight position={[4, 7, 5]} intensity={isMobile ? 2.2 : 1.0} color="#fff2d6" />
      <pointLight position={[0, 3, 4]} intensity={1.8} color="#ffe3ad" />
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={!paused}
        autoRotateSpeed={0.65}
        zoomSpeed={0.9}
        maxDistance={isMobile ? 9 : 14}
        maxPolarAngle={Math.PI / 1.85}
        minPolarAngle={Math.PI / 6}
        minDistance={0.2}
      />
      {!isMobile && (
        <Environment files={asset('/background_hdr.exr')} resolution={512}>
          {lightformers}
        </Environment>
      )}
    </>
  )
}
