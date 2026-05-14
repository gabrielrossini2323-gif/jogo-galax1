// ==========================================
// CONFIGURAÇÃO BÁSICA DO THREE.JS
// ==========================================
const scene = new THREE.Scene(); // Cria o espaço sideral vazio
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000); // Cria a câmera (nossos olhos)
const renderer = new THREE.WebGLRenderer({ antialias: true }); // Renderizador gráfico

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement); // Adiciona o jogo ao HTML

// Posição inicial da câmera (Nave no espaço)
const posCameraEspaco = { x: 0, y: 30, z: 100 };
camera.position.set(posCameraEspaco.x, posCameraEspaco.y, posCameraEspaco.z);

// ==========================================
// CRIAÇÃO DOS OBJETOS DO UNIVERSO
// ==========================================

// 1. O SOL (Fonte de luz e esfera brilhante)
const geometriaSol = new THREE.SphereGeometry(10, 32, 32);
const materialSol = new THREE.MeshBasicMaterial({ color: 0xffcc00 }); // BasicMaterial não sofre sombra
const sol = new THREE.Mesh(geometriaSol, materialSol);
scene.add(sol);

// Adicionando a Luz que vem do sol
const luzDoSol = new THREE.PointLight(0xffffff, 2, 300);
scene.add(luzDoSol);

// Luz ambiente fraca para não deixar os planetas 100% escuros de um lado
const luzAmbiente = new THREE.AmbientLight(0x404040);
scene.add(luzAmbiente);

// 2. PLANETA TERRA (Azul)
const geometriaPlaneta = new THREE.SphereGeometry(4, 32, 32);
const materialTerra = new THREE.MeshStandardMaterial({ color: 0x2233ff }); // StandardMaterial reage à luz
const terra = new THREE.Mesh(geometriaPlaneta, materialTerra);
terra.position.set(30, 0, 0); // Posiciona a Terra longe do Sol
terra.name = "Terra"; // Nomeamos para identificar no clique
scene.add(terra);

// 3. PLANETA MARTE (Vermelho)
const materialMarte = new THREE.MeshStandardMaterial({ color: 0xff3322 });
const marte = new THREE.Mesh(geometriaPlaneta, materialMarte);
marte.position.set(-45, 0, 20);
marte.name = "Marte";
scene.add(marte);

// 4. BURACO NEGRO (Esfera preta com um anel de luz)
const geometriaBuraco = new THREE.SphereGeometry(3, 32, 32);
const materialBuraco = new THREE.MeshBasicMaterial({ color: 0x000000 });
const buracoNegro = new THREE.Mesh(geometriaBuraco, materialBuraco);
buracoNegro.position.set(0, 0, -60);
scene.add(buracoNegro);

// Anel do Buraco Negro (Disco de Acreção)
const geometriaAnel = new THREE.TorusGeometry(5, 0.5, 16, 100);
const materialAnel = new THREE.MeshBasicMaterial({ color: 0xaa55ff, side: THREE.DoubleSide });
const anelBuraco = new THREE.Mesh(geometriaAnel, materialAnel);
anelBuraco.rotation.x = Math.PI / 2; // Deita o anel
buracoNegro.add(anelBuraco); // Agrupa o anel ao buraco negro

// Array para armazenar os objetos clicáveis (onde podemos pousar)
const objetosPousaveis = [terra, marte];

// ==========================================
// MECÂNICA DE POUSO (INTERAÇÃO COM O MOUSE)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let estaPousado = false;
const btnVoltar = document.getElementById('btn-voltar');

window.addEventListener('click', (event) => {
    if (estaPousado) return; // Se já estiver pousado, ignora outros cliques

    // Converte a posição do clique do mouse para coordenadas 3D (-1 a +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Dispara o raio da câmera até a posição do mouse
    raycaster.setFromCamera(mouse, camera);

    // Verifica se o raio atingiu algum dos nossos planetas
    const intersecoes = raycaster.intersectObjects(objetosPousaveis);

    if (intersecoes.length > 0) {
        const planetaAlvo = intersecoes[0].object;
        pousarNoPlaneta(planetaAlvo);
    }
});

function pousarNoPlaneta(planeta) {
    estaPousado = true;
    btnVoltar.style.display = 'block'; // Mostra o botão de voltar

    // Calcula uma posição bem perto da superfície do planeta (Primeira Pessoa)
    const offsetPosicao = new THREE.Vector3(0, 5, 10); 
    const novaPosicaoCamera = planeta.position.clone().add(offsetPosicao);

    // Usa a biblioteca TWEEN para mover a câmera suavemente até o planeta
    new TWEEN.Tween(camera.position)
        .to({ x: novaPosicaoCamera.x, y: novaPosicaoCamera.y, z: novaPosicaoCamera.z }, 2000)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .onUpdate(() => {
            camera.lookAt(planeta.position); // A câmera olha para o planeta enquanto viaja
        })
        .start();
}

// Botão para voltar ao espaço
btnVoltar.addEventListener('click', () => {
    estaPousado = false;
    btnVoltar.style.display = 'none';

    // Move a câmera de volta para a posição inicial no espaço
    new TWEEN.Tween(camera.position)
        .to({ x: posCameraEspaco.x, y: posCameraEspaco.y, z: posCameraEspaco.z }, 2000)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .onUpdate(() => {
            camera.lookAt(scene.position); // Olha para o centro (Sol)
        })
        .start();
});

// ==========================================
// LOOP DE ANIMAÇÃO (O Motor do Jogo)
// ==========================================
function animar(tempo) {
    requestAnimationFrame(animar);

    // Atualiza as animações de movimento da câmera (TWEEN)
    TWEEN.update(tempo);

    // Se NÃO estivermos pousados, os planetas continuam girando em torno do Sol
    if (!estaPousado) {
        // Rotação dos planetas em torno do sol (Usando seno e cosseno para fazer um círculo)
        const velocidade = Date.now() * 0.0005;
        
        terra.position.x = Math.cos(velocidade) * 30;
        terra.position.z = Math.sin(velocidade) * 30;
        terra.rotation.y += 0.01; // A Terra gira no próprio eixo

        marte.position.x = Math.cos(velocidade * 0.8) * 45;
        marte.position.z = Math.sin(velocidade * 0.8) * 45;
        marte.rotation.y += 0.01;

        buracoNegro.rotation.y += 0.02; // O buraco negro gira
    }

    // Só precisamos que a câmera olhe para o centro se não estiver no meio de um pouso
    if (!estaPousado && !TWEEN.getAll().length) {
         camera.lookAt(scene.position);
    }

    renderer.render(scene, camera);
}

// Inicia a animação
animar();

// Ajusta o tamanho da tela se a janela do navegador for redimensionada
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});