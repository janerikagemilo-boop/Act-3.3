import * as THREE from 'three'
import * as dat from 'lil-gui'

/**
 * Debug / Minimal Parameters
 */
const gui = new dat.GUI()

const parameters = {
    background: '#000000',
    parallaxIntensity: 0.5,
    rotSpeed: 0.25
}

/**
 * Base
 */
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()

/**
 * Textures / Material
 */
const textureLoader = new THREE.TextureLoader()
const gradientMap = (() => {
    const map = textureLoader.load('/textures/gradients/3.jpg')
    map.minFilter = THREE.NearestFilter
    map.magFilter = THREE.NearestFilter
    map.generateMipmaps = false
    return map
})()
const material = new THREE.MeshToonMaterial({ color: '#ffeded', gradientMap })

/**
 * Objects (sections)
 */
const mesh1 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.4, 16, 60), material)
const mesh2 = new THREE.Mesh(new THREE.ConeGeometry(1, 2, 32), material)
const mesh3 = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.3, 100, 16), material)
scene.add(mesh1, mesh2, mesh3)

const objectsDistance = 4
mesh1.position.set(2, 0 * -objectsDistance, 0)
mesh2.position.set(-2, 1 * -objectsDistance, 0)
mesh3.position.set(2, 2 * -objectsDistance, 0)

/**
 * Particles background
 */
const particlesGeometry = new THREE.BufferGeometry()
const particlesCount = 1500
const positions = new Float32Array(particlesCount * 3)
for (let i = 0; i < particlesCount; i++) {
    const i3 = i * 3
    positions[i3 + 0] = (Math.random() - 0.5) * 10
    positions[i3 + 1] = (Math.random() - 0.5) * objectsDistance * 3
    positions[i3 + 2] = (Math.random() - 0.5) * 10
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
const particlesMaterial = new THREE.PointsMaterial({ size: 0.02, sizeAttenuation: true, color: '#ffffff', depthWrite: false })
const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
directionalLight.position.set(1, 1, 0)
scene.add(ambientLight, directionalLight)

/**
 * Sizes
 */
const sizes = { width: window.innerWidth, height: window.innerHeight }
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera / Parallax
 */
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
cameraGroup.add(camera)

let scrollY = window.scrollY
let currentSection = 0
window.addEventListener('scroll', () => {
    scrollY = window.scrollY
    const newSection = Math.round(scrollY / sizes.height)
    if (newSection !== currentSection) {
        currentSection = newSection
        const meshes = [mesh1, mesh2, mesh3]
        const m = meshes[currentSection]
        if (m) {
            m.rotation.x += Math.PI * 0.5
            m.rotation.y += Math.PI * 0.5
        }
    }
})

const cursor = { x: 0, y: 0 }
window.addEventListener('mousemove', (event) => {
    cursor.x = event.clientX / sizes.width - 0.5
    cursor.y = event.clientY / sizes.height - 0.5
})

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearColor(parameters.background, 1)

/**
 * Minimal GUI Controls (3)
 */
gui.addColor(parameters, 'background').name('Background').onChange(v => renderer.setClearColor(v, 1))
gui.add(parameters, 'parallaxIntensity', 0, 1, 0.05).name('Parallax')
gui.add(parameters, 'rotSpeed', 0, 1, 0.01).name('Rotate Speed')

/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0
const tick = () => {
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    // Scroll camera along sections
    camera.position.y = - (scrollY / sizes.height) * objectsDistance

    // Parallax movement
    const parallaxX = cursor.x * parameters.parallaxIntensity
    const parallaxY = -cursor.y * parameters.parallaxIntensity
    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 5 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 5 * deltaTime

    // Rotate objects (single speed)
    mesh1.rotation.x += deltaTime * parameters.rotSpeed
    mesh2.rotation.x += deltaTime * parameters.rotSpeed
    mesh3.rotation.x += deltaTime * parameters.rotSpeed

    mesh1.rotation.y += deltaTime * parameters.rotSpeed
    mesh2.rotation.y += deltaTime * parameters.rotSpeed
    mesh3.rotation.y += deltaTime * parameters.rotSpeed

    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()