import { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform,
  SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput,
  TouchableOpacity, View,
} from 'react-native';
import { salvarProjetos, carregarProjetos, cadastrarUsuario, loginUsuario } from './storage';

const TEMAS = {
  claro: {
    fundo: '#F6F4EE', fundoSecundario: '#EFECE3', branco: '#FFFFFF', verde: '#3A5340',
    verdeEscuro: '#273A2C', verdeMedio: '#55725B', salvia: '#84977D', verdeClaro: '#E7EDE0',
    areia: '#ECE3D5', areiaEscura: '#DFD2BE', marrom: '#9A7556', texto: '#2C3128',
    textoSuave: '#676B61', cinza: '#8E9187', linha: '#E4E1D6', erroFundo: '#F8EAE6',
    erroTexto: '#A44E40', heroFundo: '#3A5340', heroTitulo: '#FFFFFF', heroSubtitulo: '#E4E9DF',
    heroEtiqueta: '#D5DFCE', heroBotaoFundo: '#ECE3D5', heroBotaoTexto: '#273A2C',
    botaoPrimarioFundo: '#3A5340', botaoPrimarioTexto: '#FFFFFF', detalhesFundo: '#F8F7F1',
    detalhesBorda: '#ECE9DF', formularioPlantasFundo: '#E7EDE0', formularioPlantasBorda: '#D6DFCC',
    dicaTitulo: '#273A2C',
  },
  escuro: {
    fundo: '#121613', fundoSecundario: '#1B211D', branco: '#1A201C', verde: '#88B092',
    verdeEscuro: '#E5ECE6', verdeMedio: '#6D9376', salvia: '#5C7362', verdeClaro: '#233026',
    areia: '#25231E', areiaEscura: '#36322A', marrom: '#CFA582', texto: '#E6EAE4',
    textoSuave: '#A2A89F', cinza: '#777D74', linha: '#29312B', erroFundo: '#3A211E',
    erroTexto: '#F29A8C', heroFundo: '#1F3024', heroTitulo: '#F2F6F3', heroSubtitulo: '#C8D3CA',
    heroEtiqueta: '#A8C2AE', heroBotaoFundo: '#88B092', heroBotaoTexto: '#121613',
    botaoPrimarioFundo: '#5A7D63', botaoPrimarioTexto: '#FFFFFF', detalhesFundo: '#151A17',
    detalhesBorda: '#29312B', formularioPlantasFundo: '#1D2620', formularioPlantasBorda: '#2C3A31',
    dicaTitulo: '#E6EAE4',
  },
};

const FONTE_SERIFA = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const SOMBRA_SUAVE = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 14 },
  android: { elevation: 3 },
  default: { boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)' },
});

const formatarMoeda = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarDataCurta(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function calcularStatusRega(planta) {
  const int = Number(planta.intervaloRegaDias) || 0;
  if (!int) return null;
  if (!planta.ultimaRega) return { texto: `A cada ${int}d • Aguardando 1ª rega`, atrasada: false };

  const prox = new Date(planta.ultimaRega);
  prox.setDate(prox.getDate() + int);
  prox.setHours(0, 0, 0, 0);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const diff = Math.round((prox - hoje) / 86400000);
  if (diff < 0) return { texto: `Rega atrasada (${Math.abs(diff)}d)`, atrasada: true };
  if (diff === 0) return { texto: 'Regar hoje!', atrasada: true };
  if (diff === 1) return { texto: 'Próxima rega: amanhã', atrasada: false };
  return { texto: `Próxima rega: ${formatarDataCurta(prox.toISOString())} (em ${diff}d)`, atrasada: false };
}

const inspiracoesBase = [
  {
    titulo: 'Natural e acolhedor', categoria: 'Interiores', descricao: 'Madeira, fibras naturais e tons terrosos.',
    imagem: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    simbolo: '01', ambiente: 'Sala de estar',
    objetos: ['Sofá de linho ou algodão', 'Mesa lateral de madeira', 'Cestos de fibras naturais', 'Luminária com luz quente'],
    formas: ['Móveis com cantos arredondados', 'Mesas orgânicas', 'Tapete de formato irregular'],
    circulacao: ['Deixe um caminho livre entre a entrada e as áreas de uso', 'Evite bloquear janelas com móveis altos', 'Prefira cortinas leves para permitir a passagem do ar'],
    plantas: ['Costela-de-adão', 'Ficus lyrata', 'Jiboia pendente'],
  },
  {
    titulo: 'Jardins pequenos', categoria: 'Paisagismo', descricao: 'Ideias para aproveitar cada cantinho.',
    imagem: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80',
    simbolo: '02', ambiente: 'Varanda ou quintal compacto',
    objetos: ['Vasos de barro em diferentes alturas', 'Banco estreito de madeira', 'Cachepôs suspensos', 'Pedriscos ou casca de pinus para acabamento'],
    formas: ['Canteiros curvos para suavizar o espaço', 'Jardineiras verticais', 'Composição em níveis: chão, apoio e parede'],
    circulacao: ['Mantenha uma faixa livre para caminhar e cuidar das plantas', 'Use vasos estreitos nas laterais da passagem', 'Não bloqueie portas, portões ou pontos de ventilação'],
    plantas: ['Liríope ou grama-preta para bordaduras', 'Lambari para meia-sombra', 'Ráfis para cantos protegidos'],
  },
  {
    titulo: 'Minimalismo orgânico', categoria: 'Interiores', descricao: 'Formas simples e materiais naturais.',
    imagem: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    simbolo: '03', ambiente: 'Sala e jantar',
    objetos: ['Sofá de linhas retas e tecido natural', 'Mesa de centro baixa', 'Cerâmicas artesanais', 'Poucos objetos decorativos, escolhidos com intenção'],
    formas: ['Volumes simples e geométricos', 'Contraste entre linhas retas e uma peça curva', 'Prateleiras leves e sem excesso de informação'],
    circulacao: ['Evite excesso de móveis e deixe áreas de passagem desobstruídas', 'Posicione móveis sem encostar na abertura de portas e janelas', 'Crie um espaço livre ao redor das áreas de convivência'],
    plantas: ['Zamioculca', 'Espada-de-são-jorge', 'Pacová'],
  },
  {
    titulo: 'Verde dentro de casa', categoria: 'Plantas', descricao: 'Como trazer a natureza para perto.',
    imagem: 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1200&q=80',
    simbolo: '04', ambiente: 'Sala, escritório ou quarto',
    objetos: ['Suportes de plantas em madeira', 'Prateleiras próximas à luz natural', 'Cachepôs de cerâmica', 'Bancos ou mesas auxiliares para agrupar vasos'],
    formas: ['Combine folhas grandes e pequenas', 'Alterne plantas pendentes e verticais', 'Agrupe vasos em números ímpares e alturas diferentes'],
    circulacao: ['Não concentre vasos em frente às janelas', 'Deixe espaço entre os agrupamentos para o ar circular', 'Mantenha ventiladores e saídas de ar desobstruídos'],
    plantas: ['Jiboia', 'Clorofito', 'Costela-de-adão', 'Maranta (em local sem sol direto)'],
  },
  {
    titulo: 'Japandi: calma e equilíbrio', categoria: 'Interiores', descricao: 'A simplicidade japonesa encontra o aconchego escandinavo.',
    imagem: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    simbolo: '05', ambiente: 'Sala e quarto',
    objetos: ['Sofá baixo de tecido natural', 'Mesa de madeira de linhas simples', 'Cerâmicas artesanais em tons neutros', 'Luminárias de papel ou fibras'],
    formas: ['Linhas retas combinadas com curvas suaves', 'Poucos móveis e bastante espaço vazio', 'Composições assimétricas e equilibradas'],
    circulacao: ['Mantenha o centro do cômodo livre', 'Prefira móveis baixos para preservar a sensação de amplitude', 'Use cortinas leves e não bloqueie janelas'],
    plantas: ['Ficus elastica', 'Zamioculca', 'Bambu-da-sorte em local adequado à luz'],
  },
  {
    titulo: 'Industrial urbano', categoria: 'Interiores', descricao: 'Texturas marcantes, metal e personalidade urbana.',
    imagem: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    simbolo: '06', ambiente: 'Sala e cozinha integradas',
    objetos: ['Estantes metálicas pretas', 'Mesa de madeira robusta', 'Pendentes de metal', 'Prateleiras abertas e peças vintage'],
    formas: ['Estruturas aparentes e linhas retas', 'Contraste entre superfícies brutas e peças aconchegantes', 'Prateleiras verticais para aproveitar paredes'],
    circulacao: ['Evite móveis volumosos no caminho entre cozinha e sala', 'Deixe janelas e vãos livres', 'Use tapetes para delimitar áreas sem criar barreiras'],
    plantas: ['Espada-de-são-jorge', 'Jiboia em prateleira alta', 'Ráfis em cantos iluminados'],
  },
  {
    titulo: 'Boho natural', categoria: 'Interiores', descricao: 'Camadas, texturas artesanais e um clima descontraído.',
    imagem: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    simbolo: '07', ambiente: 'Sala, quarto ou varanda',
    objetos: ['Tapete de trama artesanal', 'Almofadas de diferentes tecidos', 'Cestos de palha e macramê', 'Pufes e luminárias de fibras'],
    formas: ['Sobreposição de tecidos e estampas coordenadas', 'Mistura de peças arredondadas e orgânicas', 'Agrupamentos de quadros e objetos afetivos'],
    circulacao: ['Concentre os acessórios em pontos específicos para não ocupar passagens', 'Prefira móveis leves e fáceis de deslocar', 'Mantenha portas e janelas desobstruídas'],
    plantas: ['Jiboia', 'Columéia', 'Costela-de-adão'],
  },
  {
    titulo: 'Mediterrâneo leve', categoria: 'Interiores', descricao: 'Branco ensolarado, azul suave e materiais naturais.',
    imagem: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
    simbolo: '08', ambiente: 'Sala, cozinha ou área gourmet',
    objetos: ['Mesa de madeira clara', 'Cerâmicas azuladas', 'Cortinas de linho', 'Cestos e luminárias de palha'],
    formas: ['Arcos em nichos ou espelhos', 'Bordas arredondadas e superfícies texturizadas', 'Composição clara com poucos pontos de cor'],
    circulacao: ['Aproveite a ventilação cruzada quando houver janelas em paredes opostas', 'Use cortinas leves', 'Evite bloquear a entrada de luz natural'],
    plantas: ['Alecrim em local ensolarado', 'Lavanda em área externa adequada', 'Oliveira em vaso somente onde houver luz suficiente'],
  },
  {
    titulo: 'Quarto sereno', categoria: 'Interiores', descricao: 'Um refúgio confortável para desacelerar e descansar.',
    imagem: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
    simbolo: '09', ambiente: 'Quarto',
    objetos: ['Cabeceira estofada ou de madeira', 'Abajures com luz quente', 'Roupa de cama em algodão', 'Cortinas com bom controle de luminosidade'],
    formas: ['Cabeceira horizontal para ampliar visualmente', 'Mesas laterais compactas', 'Decoração simétrica e pouco carregada'],
    circulacao: ['Garanta passagem confortável dos dois lados da cama quando possível', 'Não posicione móveis diante da abertura das janelas', 'Mantenha a área próxima à porta livre'],
    plantas: ['Clorofito', 'Peperômia', 'Maranta em local de luz indireta'],
  },
  {
    titulo: 'Home office funcional', categoria: 'Interiores', descricao: 'Um espaço produtivo, organizado e cheio de luz.',
    imagem: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
    simbolo: '10', ambiente: 'Escritório ou canto de estudos',
    objetos: ['Mesa com profundidade adequada', 'Cadeira ergonômica', 'Organizadores de mesa', 'Luminária direcionável e painel para recados'],
    formas: ['Prateleiras verticais para liberar a bancada', 'Mesa reta ou em L conforme o espaço', 'Fios organizados e superfícies desimpedidas'],
    circulacao: ['Deixe espaço para afastar a cadeira sem bloquear a passagem', 'Posicione a tela evitando reflexos diretos', 'Mantenha a janela livre para ventilação'],
    plantas: ['Jiboia', 'Zamioculca', 'Clorofito'],
  },
  {
    titulo: 'Varanda tropical', categoria: 'Paisagismo', descricao: 'Um pequeno refúgio verde para relaxar ao ar livre.',
    imagem: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    simbolo: '11', ambiente: 'Varanda e sacada',
    objetos: ['Poltrona compacta para área externa', 'Vasos resistentes ao clima local', 'Banco-baú para guardar acessórios', 'Lanternas e iluminação indireta'],
    formas: ['Agrupe vasos em alturas diferentes', 'Use jardineiras no perímetro sem fechar a passagem', 'Combine folhas largas, pendentes e verticais'],
    circulacao: ['Preserve a passagem até a porta', 'Não sobrecarregue o guarda-corpo com vasos', 'Considere a direção do vento e a drenagem da água'],
    plantas: ['Clúsia', 'Liríope', 'Jiboia em local protegido', 'Pleomele conforme incidência de luz'],
  },
  {
    titulo: 'Jardim vertical', categoria: 'Paisagismo', descricao: 'Verde nas paredes para aproveitar espaços compactos.',
    imagem: 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1200&q=80',
    simbolo: '12', ambiente: 'Varanda, quintal ou área de serviço',
    objetos: ['Painel modular próprio para jardim vertical', 'Irrigação compatível com as espécies', 'Vasos leves com boa drenagem', 'Suportes resistentes à umidade'],
    formas: ['Módulos retangulares em composição contínua', 'Desenho em faixas ou blocos', 'Mistura de plantas pendentes e compactas'],
    circulacao: ['Não instale o painel em passagem estreita', 'Verifique a ventilação e a impermeabilização da parede', 'Deixe acesso para manutenção e rega'],
    plantas: ['Peperômias', 'Samambaia em local úmido e protegido', 'Lambari', 'Jiboia'],
  },
  {
    titulo: 'Entrada acolhedora', categoria: 'Paisagismo', descricao: 'Um primeiro olhar convidativo com vasos, textura e iluminação.',
    imagem: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    simbolo: '13', ambiente: 'Hall, entrada ou fachada',
    objetos: ['Vaso de destaque junto à porta', 'Banco estreito ou aparador', 'Arandela de luz quente', 'Capacho de fibra natural'],
    formas: ['Composição em pares para criar equilíbrio', 'Um vaso alto combinado com volumes menores', 'Caminho visual livre até a entrada'],
    circulacao: ['Mantenha a abertura completa da porta', 'Não reduza a largura útil da passagem com vasos', 'Escolha plantas que não tenham espinhos em áreas de circulação'],
    plantas: ['Ráfis', 'Buxinho em local adequado', 'Lírio-da-paz em entrada protegida e iluminada'],
  },
];

const opcoesPaletas = [
  [{ nome: 'Rosa antigo', cor: '#C98F91' }, { nome: 'Creme', cor: '#F1E5D5' }, { nome: 'Vinho', cor: '#713F4A' }, { nome: 'Verde seco', cor: '#87917A' }],
  [{ nome: 'Azul petróleo', cor: '#315D66' }, { nome: 'Areia', cor: '#D9C7A7' }, { nome: 'Mostarda', cor: '#C59A43' }, { nome: 'Marfim', cor: '#F4F0E5' }],
  [{ nome: 'Lavanda', cor: '#A99ABF' }, { nome: 'Cinza claro', cor: '#D8D8D3' }, { nome: 'Ameixa', cor: '#70546F' }, { nome: 'Verde névoa', cor: '#AAB7A4' }],
  [{ nome: 'Terracota', cor: '#B96F50' }, { nome: 'Pêssego', cor: '#E8B99E' }, { nome: 'Palha', cor: '#E8D8B8' }, { nome: 'Oliva', cor: '#737B4F' }],
  [{ nome: 'Azul céu', cor: '#9DBBCB' }, { nome: 'Azul profundo', cor: '#42677C' }, { nome: 'Branco', cor: '#F5F4EF' }, { nome: 'Caramelo', cor: '#B78356' }],
  [{ nome: 'Verde floresta', cor: '#355846' }, { nome: 'Sálvia', cor: '#A8B49A' }, { nome: 'Argila', cor: '#C47C62' }, { nome: 'Linho', cor: '#E9DFCC' }],
  [{ nome: 'Amarelo manteiga', cor: '#E8D58E' }, { nome: 'Azul acinzentado', cor: '#829AA4' }, { nome: 'Branco quente', cor: '#F3EBDD' }, { nome: 'Madeira', cor: '#A97850' }],
  [{ nome: 'Coral', cor: '#D98270' }, { nome: 'Verde água', cor: '#8EB7A8' }, { nome: 'Baunilha', cor: '#F1E4C8' }, { nome: 'Grafite', cor: '#55565A' }],
  [{ nome: 'Mostarda', cor: '#C59B3B' }, { nome: 'Azul marinho', cor: '#354B65' }, { nome: 'Cinza pedra', cor: '#B9B7AE' }, { nome: 'Branco', cor: '#F7F4EC' }],
  [{ nome: 'Malva', cor: '#B89AAA' }, { nome: 'Verde sálvia', cor: '#A0AA91' }, { nome: 'Areia rosada', cor: '#D9BFB0' }, { nome: 'Cacau', cor: '#76594B' }],
  [{ nome: 'Verde limão suave', cor: '#B5C77B' }, { nome: 'Azul piscina', cor: '#75B7B4' }, { nome: 'Branco', cor: '#F5F2E8' }, { nome: 'Madeira clara', cor: '#C49A72' }],
  [{ nome: 'Ferrugem', cor: '#A85E43' }, { nome: 'Concreto', cor: '#A7A7A0' }, { nome: 'Preto suave', cor: '#3E4140' }, { nome: 'Mel', cor: '#C99B62' }],
  [{ nome: 'Lilás', cor: '#B7A5C9' }, { nome: 'Verde menta', cor: '#A7C7B2' }, { nome: 'Creme', cor: '#F2EBDD' }, { nome: 'Rosa chá', cor: '#D6A7A0' }],
];

const paletasEmbaralhadas = [...opcoesPaletas].sort(() => Math.random() - 0.5);
const inspiracoes = inspiracoesBase.map((item, i) => ({
  ...item,
  paleta: paletasEmbaralhadas[i % paletasEmbaralhadas.length],
  numeroPaleta: i + 1,
}));

const plantasIniciais = [
  { id: '1', nome: 'Costela-de-adão', categoria: 'Internas', luz: 'Luz indireta', agua: '1 a 2x por semana', intervaloRegaDias: 4, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600' },
  { id: '2', nome: 'Jiboia', categoria: 'Fáceis de cuidar', luz: 'Meia-sombra', agua: 'Solo seco ao toque', intervaloRegaDias: 5, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b47?w=600' },
  { id: '3', nome: 'Espada-de-são-jorge', categoria: 'Fáceis de cuidar', luz: 'Sol ou sombra', agua: 'Pouca água', intervaloRegaDias: 10, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://images.unsplash.com/photo-1593482892290-f54927ae2b3d?w=600' },
  { id: '4', nome: 'Peperômia', categoria: 'Internas', luz: 'Luz indireta', agua: 'Solo levemente úmido', intervaloRegaDias: 5, ultimaRega: null, petFriendly: true, diario: [], imagem: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=600' },
  { id: '5', nome: 'Orquídea Phalaenopsis', categoria: 'Internas', luz: 'Luz indireta', agua: '1x por semana', intervaloRegaDias: 7, ultimaRega: null, petFriendly: true, diario: [], imagem: 'https://unsplash.com/photos/pretty-purple-orchids-bloom-in-sunlight-6ygn8Cj5qSY/download?force=true&w=600' },
  { id: '6', nome: 'Antúrio', categoria: 'Internas', luz: 'Meia-sombra', agua: '2x por semana', intervaloRegaDias: 3, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://unsplash.com/photos/red-anthurium-flowers-with-green-leaves-LWokjHO-wCk/download?force=true&w=600' },
  { id: '7', nome: 'Lírio-da-paz', categoria: 'Fáceis de cuidar', luz: 'Meia-sombra', agua: 'Manter solo úmido', intervaloRegaDias: 3, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://unsplash.com/photos/a-close-up-of-a-white-flower-with-green-leaves-ghcmWGOpOxk/download?force=true&w=600' },
  { id: '8', nome: 'Violeta-africana', categoria: 'Internas', luz: 'Luz indireta', agua: '2x por semana (na terra)', intervaloRegaDias: 4, ultimaRega: null, petFriendly: true, diario: [], imagem: 'https://unsplash.com/photos/a-group-of-purple-flowers-sitting-on-top-of-a-leaf-oatNLuTMfiY/download?force=true&w=600' },
  { id: '9', nome: 'Lavanda', categoria: 'Externas', luz: 'Sol pleno', agua: 'Solo seco ao toque', intervaloRegaDias: 4, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://unsplash.com/photos/purple-lavender-flowers-blooming-in-soft-focus-epA_JbUorJY/download?force=true&w=600' },
  { id: '10', nome: 'Hibisco', categoria: 'Externas', luz: 'Sol pleno', agua: '3x por semana', intervaloRegaDias: 2, ultimaRega: null, petFriendly: true, diario: [], imagem: 'https://unsplash.com/photos/a-vibrant-red-hibiscus-flower-with-green-leaves-GjOhLs43-sk/download?force=true&w=600' },
  { id: '11', nome: 'Gerânio', categoria: 'Fáceis de cuidar', luz: 'Sol da manhã', agua: '2 a 3x por semana', intervaloRegaDias: 3, ultimaRega: null, petFriendly: false, diario: [], imagem: 'https://unsplash.com/photos/pale-pink-geranium-flowers-in-bloom-omNB_onC6tA/download?force=true&w=600' },
  { id: '12', nome: 'Sunpatiens', categoria: 'Externas', luz: 'Sol pleno ou meia-sombra', agua: 'A cada 2 dias', intervaloRegaDias: 2, ultimaRega: null, petFriendly: true, diario: [], imagem: 'https://unsplash.com/photos/light-purple-impatiens-flowers-D6rdCTE25TA/download?force=true&w=600' },
];

export default function App() {
  const [tela, setTela] = useState('inicio');
  const [modoNoturno, setModoNoturno] = useState(false);
  const C = modoNoturno ? TEMAS.escuro : TEMAS.claro;
  const styles = useMemo(() => createStyles(C, modoNoturno), [C, modoNoturno]);

  const [projetos, setProjetos] = useState([]);
  const [nome, setNome] = useState('');
  const [ambiente, setAmbiente] = useState('');
  const [descricao, setDescricao] = useState('');
  const [largura, setLargura] = useState('');
  const [comprimento, setComprimento] = useState('');
  const [peDireito, setPeDireito] = useState('');
  const [incidenciaSol, setIncidenciaSol] = useState('Luz indireta');
  const [orcamentoEstimado, setOrcamentoEstimado] = useState('');
  const [paletaProjeto, setPaletaProjeto] = useState([]);
  const [numeroPaletaProjeto, setNumeroPaletaProjeto] = useState(null);
  const [inspiracaoProjeto, setInspiracaoProjeto] = useState('');
  const [projetoSelecionado, setProjetoSelecionado] = useState(null);
  const [editandoId, setEditandoId] = useState(null);

  const [novaTarefaTexto, setNovaTarefaTexto] = useState('');
  const [novoGastoNome, setNovoGastoNome] = useState('');
  const [novoGastoValor, setNovoGastoValor] = useState('');
  const [seletorPlantaProjetoId, setSeletorPlantaProjetoId] = useState(null);

  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');
  const [inspiracaoSelecionada, setInspiracaoSelecionada] = useState(null);

  const [plantas, setPlantas] = useState(plantasIniciais);
  const [buscaPlanta, setBuscaPlanta] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
  const [nomePlanta, setNomePlanta] = useState('');
  const [categoriaPlanta, setCategoriaPlanta] = useState('Internas');
  const [luz, setLuz] = useState('');
  const [agua, setAgua] = useState('');
  const [intervaloRega, setIntervaloRega] = useState('4');
  const [petFriendlyCadastro, setPetFriendlyCadastro] = useState(true);
  const [imagem, setImagem] = useState('');
  const [plantaDiarioAbertaId, setPlantaDiarioAbertaId] = useState(null);
  const [novaNotaDiario, setNovaNotaDiario] = useState('');

  const [usuario, setUsuario] = useState(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);
  const [carregandoAuth, setCarregandoAuth] = useState(false);
  const [modoAuth, setModoAuth] = useState('login');
  const [nomeCadastro, setNomeCadastro] = useState('');
  const [emailAuth, setEmailAuth] = useState('');
  const [senhaAuth, setSenhaAuth] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroAuth, setErroAuth] = useState('');

  useEffect(() => {
    (async () => {
      try {
        if ((await AsyncStorage.getItem('@lotus:tema')) === 'escuro') setModoNoturno(true);
        const sessaoSalva = await AsyncStorage.getItem('@lotus:sessao');
        const sessao = sessaoSalva ? JSON.parse(sessaoSalva) : null;
        if (sessao?.usuario?.id) {
          setUsuario(sessao.usuario);
          const dados = await carregarProjetos(sessao.usuario.id);
          setProjetos(Array.isArray(dados) ? dados : []);
          const plantasSalvas = await AsyncStorage.getItem(`@lotus:plantas:${sessao.usuario.id}`);
          const listaPlantas = plantasSalvas ? JSON.parse(plantasSalvas) : null;
          if (Array.isArray(listaPlantas) && listaPlantas.length > 0) setPlantas(listaPlantas);
        }
      } catch (e) {
        console.error('Erro ao restaurar sessão:', e);
        await AsyncStorage.removeItem('@lotus:sessao');
      } finally {
        setCarregandoSessao(false);
      }
    })();
  }, []);

  async function alternarModoNoturno(valor) {
    const novo = typeof valor === 'boolean' ? valor : !modoNoturno;
    setModoNoturno(novo);
    try { await AsyncStorage.setItem('@lotus:tema', novo ? 'escuro' : 'claro'); } catch {}
  }

  async function atualizarProjetos(lista) {
    setProjetos(lista);
    if (usuario?.id) try { await salvarProjetos(lista, usuario.id); } catch {}
  }

  async function atualizarPlantas(lista) {
    setPlantas(lista);
    if (usuario?.id) try { await AsyncStorage.setItem(`@lotus:plantas:${usuario.id}`, JSON.stringify(lista)); } catch {}
  }

  async function autenticar(ehCadastro) {
    if (ehCadastro) {
      if (!nomeCadastro.trim() || !emailAuth.trim() || !senhaAuth || !confirmarSenha) return setErroAuth('Preencha todos os campos.');
      if (senhaAuth.length < 8) return setErroAuth('A senha precisa ter pelo menos 8 caracteres.');
      if (senhaAuth !== confirmarSenha) return setErroAuth('As senhas não coincidem.');
    } else if (!emailAuth.trim() || !senhaAuth) {
      return setErroAuth('Informe seu e-mail e sua senha.');
    }

    setCarregandoAuth(true);
    setErroAuth('');
    try {
      const dadosUsuario = ehCadastro
        ? await cadastrarUsuario({ nome: nomeCadastro, email: emailAuth, senha: senhaAuth })
        : await loginUsuario({ email: emailAuth, senha: senhaAuth });

      await AsyncStorage.setItem('@lotus:sessao', JSON.stringify({ usuario: dadosUsuario }));
      setUsuario(dadosUsuario);

      if (ehCadastro) {
        setProjetos([]);
        setPlantas(plantasIniciais);
      } else {
        const proj = await carregarProjetos(dadosUsuario.id);
        setProjetos(Array.isArray(proj) ? proj : []);
        const pl = await AsyncStorage.getItem(`@lotus:plantas:${dadosUsuario.id}`);
        setPlantas(pl ? JSON.parse(pl) : plantasIniciais);
      }

      setTela('inicio');
      setNomeCadastro(''); setEmailAuth(''); setSenhaAuth(''); setConfirmarSenha(''); setErroAuth('');
    } catch (erro) {
      setErroAuth(erro.message || (ehCadastro ? 'Não foi possível criar a conta.' : 'Não foi possível entrar na conta.'));
    } finally {
      setCarregandoAuth(false);
    }
  }

  function alternarModoAuth(novoModo) {
    setModoAuth(novoModo); setErroAuth(''); setSenhaAuth(''); setConfirmarSenha(''); setMostrarSenha(false);
  }

  async function sairDaConta() {
    try { await AsyncStorage.removeItem('@lotus:sessao'); } catch {}
    setUsuario(null); setProjetos([]); setPlantas(plantasIniciais);
    setTela('inicio'); setModoAuth('login'); setNomeCadastro(''); setEmailAuth(''); setSenhaAuth(''); setConfirmarSenha(''); setErroAuth('');
  }

  function limparFormularioProjeto() {
    setNome(''); setAmbiente(''); setDescricao(''); setLargura(''); setComprimento('');
    setPeDireito(''); setIncidenciaSol('Luz indireta'); setOrcamentoEstimado('');
    setPaletaProjeto([]); setNumeroPaletaProjeto(null); setInspiracaoProjeto('');
  }

  async function salvarProjetoForm() {
    if (!nome.trim() || !ambiente.trim()) return Alert.alert('Campos obrigatórios', 'Informe o nome do projeto e o tipo de ambiente.');

    const dadosBase = {
      nome: nome.trim(),
      ambiente: ambiente.trim(),
      descricao: descricao.trim(),
      medidas: { largura: largura.trim(), comprimento: comprimento.trim(), peDireito: peDireito.trim(), sol: incidenciaSol },
      paleta: paletaProjeto,
      numeroPaleta: numeroPaletaProjeto,
      inspiracao: inspiracaoProjeto,
    };

    const estimado = parseFloat(orcamentoEstimado.replace(',', '.')) || 0;

    if (editandoId) {
      const lista = projetos.map((item) =>
        String(item.id) === String(editandoId)
          ? { ...item, ...dadosBase, orcamento: { estimado, gastos: item.orcamento?.gastos || [] } }
          : item
      );
      await atualizarProjetos(lista);
      limparFormularioProjeto();
      setEditandoId(null);
      setProjetoSelecionado(null);
      Alert.alert('Projeto atualizado', 'Suas alterações foram salvas!');
    } else {
      const novo = {
        id: Date.now().toString(),
        ...dadosBase,
        orcamento: { estimado, gastos: [] },
        tarefas: [],
        plantasVinculadas: [],
      };
      await atualizarProjetos([...projetos, novo]);
      limparFormularioProjeto();
      Alert.alert('Projeto criado', 'Seu planejamento foi salvo.');
    }
  }

  function iniciarEdicao(p) {
    setNome(p.nome); setAmbiente(p.ambiente); setDescricao(p.descricao || '');
    setLargura(p.medidas?.largura || ''); setComprimento(p.medidas?.comprimento || '');
    setPeDireito(p.medidas?.peDireito || ''); setIncidenciaSol(p.medidas?.sol || 'Luz indireta');
    setOrcamentoEstimado(p.orcamento?.estimado ? String(p.orcamento.estimado) : '');
    setPaletaProjeto(p.paleta || []); setNumeroPaletaProjeto(p.numeroPaleta || null);
    setInspiracaoProjeto(p.inspiracao || ''); setEditandoId(p.id);
  }

  function cancelarEdicao() {
    limparFormularioProjeto();
    setEditandoId(null);
  }

  function confirmarExclusao(titulo, msg, onConfirm) {
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) onConfirm();
    } else {
      Alert.alert(titulo, msg, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: onConfirm }]);
    }
  }

  const excluirProjeto = (id) =>
    confirmarExclusao('Excluir projeto', 'Deseja realmente excluir este planejamento?', async () => {
      await atualizarProjetos(projetos.filter((item) => String(item.id) !== String(id)));
      setProjetoSelecionado(null);
      if (String(editandoId) === String(id)) cancelarEdicao();
    });

  const atualizarProjetoPorId = (id, fn) =>
    atualizarProjetos(projetos.map((p) => (String(p.id) === String(id) ? fn(p) : p)));

  async function adicionarTarefaProjeto(projetoId) {
    if (!novaTarefaTexto.trim()) return;
    const texto = novaTarefaTexto.trim();
    setNovaTarefaTexto('');
    await atualizarProjetoPorId(projetoId, (p) => ({
      ...p, tarefas: [...(p.tarefas || []), { id: Date.now().toString(), texto, concluida: false }],
    }));
  }

  const alternarTarefaProjeto = (projetoId, tarefaId) =>
    atualizarProjetoPorId(projetoId, (p) => ({
      ...p, tarefas: (p.tarefas || []).map((t) => (t.id === tarefaId ? { ...t, concluida: !t.concluida } : t)),
    }));

  const removerTarefaProjeto = (projetoId, tarefaId) =>
    atualizarProjetoPorId(projetoId, (p) => ({
      ...p, tarefas: (p.tarefas || []).filter((t) => t.id !== tarefaId),
    }));

  async function adicionarGastoProjeto(projetoId) {
    const valor = parseFloat(novoGastoValor.replace(',', '.'));
    if (!novoGastoNome.trim() || Number.isNaN(valor) || valor <= 0)
      return Alert.alert('Gasto inválido', 'Informe a descrição do item e um valor válido.');

    const desc = novoGastoNome.trim();
    setNovoGastoNome(''); setNovoGastoValor('');
    await atualizarProjetoPorId(projetoId, (p) => {
      const orc = p.orcamento || { estimado: 0, gastos: [] };
      return { ...p, orcamento: { ...orc, gastos: [...(orc.gastos || []), { id: Date.now().toString(), descricao: desc, valor }] } };
    });
  }

  const removerGastoProjeto = (projetoId, gastoId) =>
    atualizarProjetoPorId(projetoId, (p) => {
      const orc = p.orcamento || { estimado: 0, gastos: [] };
      return { ...p, orcamento: { ...orc, gastos: (orc.gastos || []).filter((g) => g.id !== gastoId) } };
    });

  const alternarPlantaNoProjeto = (projetoId, planta) =>
    atualizarProjetoPorId(projetoId, (p) => {
      const vinc = p.plantasVinculadas || [];
      const existe = vinc.some((x) => String(x.id) === String(planta.id));
      return {
        ...p,
        plantasVinculadas: existe
          ? vinc.filter((x) => String(x.id) !== String(planta.id))
          : [...vinc, { id: planta.id, nome: planta.nome, luz: planta.luz }],
      };
    });

  async function adicionarPlanta() {
    if (!nomePlanta.trim() || !luz.trim() || !agua.trim())
      return Alert.alert('Faltam informações', 'Preencha o nome, a iluminação e os cuidados com a água.');

    const url = imagem.trim();
    if (url && !/^https?:\/\/.+/i.test(url))
      return Alert.alert('Endereço inválido', 'Informe um link de imagem começando com http:// ou https://.');

    await atualizarPlantas([
      ...plantas,
      {
        id: Date.now().toString(),
        nome: nomePlanta.trim(),
        categoria: categoriaPlanta,
        luz: luz.trim(),
        agua: agua.trim(),
        intervaloRegaDias: parseInt(intervaloRega, 10) || 4,
        ultimaRega: null,
        petFriendly: petFriendlyCadastro,
        diario: [],
        imagem: url || 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',
      },
    ]);

    setNomePlanta(''); setLuz(''); setAgua(''); setIntervaloRega('4'); setPetFriendlyCadastro(true); setImagem('');
    Alert.alert('Planta adicionada!', 'Sua nova planta foi incluída no catálogo.');
  }

  const registrarRegaHoje = (id) =>
    atualizarPlantas(plantas.map((p) => (p.id === id ? { ...p, ultimaRega: new Date().toISOString() } : p)));

  async function adicionarNotaDiarioPlanta(id) {
    if (!novaNotaDiario.trim()) return;
    const texto = novaNotaDiario.trim();
    const data = formatarDataCurta(new Date().toISOString());
    setNovaNotaDiario('');
    await atualizarPlantas(
      plantas.map((p) => (p.id === id ? { ...p, diario: [{ id: Date.now().toString(), data, texto }, ...(p.diario || [])] } : p))
    );
  }

  const excluirPlanta = (id) =>
    confirmarExclusao('Excluir planta', 'Deseja realmente remover esta planta?', () =>
      atualizarPlantas(plantas.filter((p) => p.id !== id))
    );

  function navegar(destino) {
    setTela(destino);
    setProjetoSelecionado(null);
    setSeletorPlantaProjetoId(null);
  }

  const inicialUsuario = usuario?.nome ? usuario.nome.trim().charAt(0).toUpperCase() : 'L';

  const renderCabecalho = (legenda = 'PAISAGISMO & DESIGN DE INTERIORES') => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navegar('inicio')} activeOpacity={0.8}>
        <Text style={styles.headerLegenda}>{legenda}</Text>
        <Text style={styles.logo}>lotus<Text style={styles.ponto}>.</Text></Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.avatar} onPress={() => navegar('perfil')} activeOpacity={0.8}>
        <Text style={styles.avatarTexto}>{inicialUsuario}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTituloSecao = ({ etiqueta, titulo, descricao }) => (
    <View style={styles.tituloSecao}>
      {!!etiqueta && <Text style={styles.etiqueta}>{etiqueta}</Text>}
      <Text style={styles.tituloGrande}>{titulo}</Text>
      {!!descricao && <Text style={styles.descricaoTopo}>{descricao}</Text>}
    </View>
  );

  const renderRodape = () => (
    <View style={styles.rodape}>
      <View style={styles.rodapeLinha} />
      <Text style={styles.rodapeLogo}>lotus<Text style={styles.ponto}>.</Text></Text>
      <Text style={styles.rodapeTexto}>Cultive ideias. Transforme espaços.</Text>
      <Text style={styles.rodapeFinal}>PAISAGISMO & DESIGN DE INTERIORES</Text>
    </View>
  );

  const renderPaleta = (paleta) => (
    <View style={styles.projetoPaletaLinha}>
      {paleta.map((cor, index) => (
        <View key={`${cor.cor}-${index}`} style={styles.projetoPaletaItem}>
          <View style={[styles.projetoPaletaAmostra, { backgroundColor: cor.cor }]} />
          <Text style={styles.projetoPaletaNome}>{index + 1}. {cor.nome}</Text>
          <Text style={styles.projetoPaletaHex}>{cor.cor}</Text>
        </View>
      ))}
    </View>
  );

  if (carregandoSessao) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style={modoNoturno ? 'light' : 'dark'} />
        <Text style={styles.logo}>lotus<Text style={styles.ponto}>.</Text></Text>
        <ActivityIndicator size="small" color={C.verde} style={{ marginTop: 14 }} />
      </SafeAreaView>
    );
  }

  if (!usuario) {
    const ehCadastro = modoAuth === 'cadastro';
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style={modoNoturno ? 'light' : 'dark'} />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.authHero}>
              <View style={styles.heroCirculoDecorativo} />
              <Text style={styles.heroEtiqueta}>PAISAGISMO & DESIGN DE INTERIORES</Text>
              <Text style={styles.authLogo}>lotus<Text style={styles.authPonto}>.</Text></Text>
              <Text style={styles.authSubtitulo}>
                {ehCadastro
                  ? 'Crie sua conta para organizar projetos, referências e seu catálogo botânico.'
                  : 'Entre na sua conta para continuar cultivando seus ambientes.'}
              </Text>
              <Text style={styles.heroDecoracao}>lotus.</Text>
            </View>

            <View style={styles.authCard}>
              <View style={styles.authAbas}>
                {[['login', 'Entrar'], ['cadastro', 'Criar conta']].map(([modo, label]) => {
                  const ativo = modoAuth === modo;
                  return (
                    <TouchableOpacity key={modo} style={[styles.authAba, ativo && styles.authAbaAtiva]} onPress={() => alternarModoAuth(modo)} activeOpacity={0.85}>
                      <Text style={[styles.authAbaTexto, ativo && styles.authAbaTextoAtivo]}>{label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {!!erroAuth && (
                <View style={styles.authErroBox}>
                  <Text style={styles.authErroTexto}>⚠ {erroAuth}</Text>
                </View>
              )}

              {ehCadastro && (
                <>
                  <Text style={styles.label}>Nome completo *</Text>
                  <TextInput style={styles.input} placeholder="Como gostaria de ser chamado(a)?" placeholderTextColor={C.cinza} value={nomeCadastro} onChangeText={setNomeCadastro} autoCapitalize="words" />
                </>
              )}

              <Text style={styles.label}>E-mail *</Text>
              <TextInput style={styles.input} placeholder="voce@exemplo.com" placeholderTextColor={C.cinza} value={emailAuth} onChangeText={setEmailAuth} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

              <View style={styles.labelLinha}>
                <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>Senha *</Text>
                <TouchableOpacity onPress={() => setMostrarSenha((prev) => !prev)}>
                  <Text style={styles.mostrarSenhaTexto}>{mostrarSenha ? 'Ocultar' : 'Mostrar'}</Text>
                </TouchableOpacity>
              </View>
              <TextInput style={styles.input} placeholder={ehCadastro ? 'Mínimo de 8 caracteres' : 'Digite sua senha'} placeholderTextColor={C.cinza} value={senhaAuth} onChangeText={setSenhaAuth} secureTextEntry={!mostrarSenha} />

              {ehCadastro && (
                <>
                  <Text style={styles.label}>Confirmar senha *</Text>
                  <TextInput style={styles.input} placeholder="Repita sua senha" placeholderTextColor={C.cinza} value={confirmarSenha} onChangeText={setConfirmarSenha} secureTextEntry={!mostrarSenha} />
                </>
              )}

              <TouchableOpacity style={[styles.botaoPrincipal, carregandoAuth && { opacity: 0.7 }]} onPress={() => autenticar(ehCadastro)} disabled={carregandoAuth} activeOpacity={0.9}>
                {carregandoAuth ? <ActivityIndicator color={C.botaoPrimarioTexto} /> : <Text style={styles.botaoPrincipalTexto}>{ehCadastro ? 'Cadastrar e entrar  →' : 'Entrar no Lotus  →'}</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.authTrocaLink} onPress={() => alternarModoAuth(ehCadastro ? 'login' : 'cadastro')}>
                <Text style={styles.authTrocaTexto}>
                  {ehCadastro ? 'Já possui cadastro? ' : 'Ainda não tem conta? '}
                  <Text style={styles.authTrocaDestaque}>{ehCadastro ? 'Entrar' : 'Criar conta'}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const filtradas = inspiracoes.filter((item) => {
    const catOk = categoria === 'Todos' || item.categoria === categoria;
    const buscaOk = item.titulo.toLowerCase().includes(busca.toLowerCase()) || item.descricao.toLowerCase().includes(busca.toLowerCase());
    return catOk && buscaOk;
  });

  const plantasFiltradas = plantas.filter((planta) => {
    const nomeOk = planta.nome.toLowerCase().includes(buscaPlanta.toLowerCase());
    if (categoriaAtiva === 'Pet Friendly') return nomeOk && planta.petFriendly === true;
    return nomeOk && (categoriaAtiva === 'Todas' || planta.categoria === categoriaAtiva);
  });

  const paginas = [
    { id: 'inicio', simbolo: '⌂', nome: 'Início' },
    { id: 'projetos', simbolo: '▤', nome: 'Projetos' },
    { id: 'inspiracoes', simbolo: '◈', nome: 'Ideias' },
    { id: 'plantas', simbolo: '❧', nome: 'Plantas' },
    { id: 'perfil', simbolo: '○', nome: 'Perfil' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={modoNoturno ? 'light' : 'dark'} />

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollCentralizado}>
        {tela === 'inicio' && (
          <>
            {renderCabecalho()}

            <View style={styles.hero}>
              <View style={styles.heroCirculoDecorativo} />
              <Text style={styles.heroEtiqueta}>OLÁ, {usuario.nome?.split(' ')[0]?.toUpperCase() || 'BEM-VINDO(A)'}</Text>
              <Text style={styles.heroTitulo}>Um lugar para suas ideias ganharem forma.</Text>
              <Text style={styles.heroDescricao}>Planeje ambientes, descubra referências e encontre novas maneiras de aproximar a natureza do seu espaço.</Text>
              <TouchableOpacity style={styles.heroBotao} onPress={() => navegar('projetos')} activeOpacity={0.9}>
                <Text style={styles.heroBotaoTexto}>Meus projetos  →</Text>
              </TouchableOpacity>
              <Text style={styles.heroDecoracao}>lotus.</Text>
            </View>

            <View style={styles.resumo}>
              {[
                ['projetos', '▤', projetos.length, 'Projetos salvos'],
                ['plantas', '❧', plantas.length, 'Espécies no catálogo'],
              ].map(([dest, icone, qtd, leg], i) => (
                <View key={dest} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                  {i === 1 && <View style={styles.resumoLinha} />}
                  <TouchableOpacity style={styles.resumoItem} onPress={() => navegar(dest)} activeOpacity={0.8}>
                    <View style={styles.resumoBadge}><Text style={styles.resumoBadgeTexto}>{icone}</Text></View>
                    <Text style={styles.resumoNumero}>{String(qtd).padStart(2, '0')}</Text>
                    <Text style={styles.resumoLegenda}>{leg}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <View style={styles.secao}>
              <Text style={styles.etiqueta}>EXPLORE O APLICATIVO</Text>
              <Text style={styles.tituloSecaoTexto}>O que você procura?</Text>

              {[
                { id: 'projetos', numero: '01', titulo: 'Projetos', descricao: 'Organize suas ideias e planejamentos.' },
                { id: 'inspiracoes', numero: '02', titulo: 'Inspirações', descricao: 'Referências para seus próximos ambientes.' },
                { id: 'plantas', numero: '03', titulo: 'Plantas', descricao: 'Conheça espécies e seus cuidados.' },
              ].map((item) => (
                <TouchableOpacity key={item.id} style={styles.menuCard} onPress={() => navegar(item.id)} activeOpacity={0.85}>
                  <View style={styles.menuNumeroBadge}><Text style={styles.menuNumero}>{item.numero}</Text></View>
                  <View style={styles.menuInfo}>
                    <Text style={styles.menuTitulo}>{item.titulo}</Text>
                    <Text style={styles.menuDescricao}>{item.descricao}</Text>
                  </View>
                  <View style={styles.setaCirculo}><Text style={styles.seta}>↗</Text></View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.dica}>
              <View style={styles.dicaTopo}>
                <Text style={styles.dicaIcone}>☀</Text>
                <Text style={styles.etiqueta}>NOTA DE PAISAGISMO</Text>
              </View>
              <Text style={styles.dicaTitulo}>Observe a luz antes de escolher suas plantas.</Text>
              <Text style={styles.dicaTexto}>
                A iluminação disponível no ambiente influencia diretamente no desenvolvimento de cada espécie. Antes de escolher, observe como a luz entra no espaço.
              </Text>
            </View>

            {renderRodape()}
          </>
        )}

        {tela === 'projetos' && (
          <>
            {renderCabecalho()}
            {renderTituloSecao({ etiqueta: 'SEU ESPAÇO, SUAS IDEIAS', titulo: 'Projetos', descricao: 'Seus planejamentos reunidos em um só lugar.' })}

            <View style={styles.formulario}>
              <Text style={styles.formEtiqueta}>{editandoId ? 'EDITANDO PLANEJAMENTO' : 'NOVO PLANEJAMENTO'}</Text>
              <Text style={styles.formTitulo}>{editandoId ? 'Editar projeto' : 'Adicionar projeto'}</Text>

              <Text style={styles.label}>Nome do projeto *</Text>
              <TextInput style={styles.input} placeholder="Ex.: Jardim da varanda" placeholderTextColor={C.cinza} value={nome} onChangeText={setNome} />

              <Text style={styles.label}>Tipo de ambiente *</Text>
              <TextInput style={styles.input} placeholder="Ex.: Sala, quarto, jardim..." placeholderTextColor={C.cinza} value={ambiente} onChangeText={setAmbiente} />

              <Text style={styles.label}>Medidas do ambiente (opcional)</Text>
              <View style={styles.medidasLinha}>
                <TextInput style={[styles.input, styles.medidaInput]} placeholder="Largura (m)" placeholderTextColor={C.cinza} value={largura} onChangeText={setLargura} keyboardType="decimal-pad" />
                <TextInput style={[styles.input, styles.medidaInput]} placeholder="Compr. (m)" placeholderTextColor={C.cinza} value={comprimento} onChangeText={setComprimento} keyboardType="decimal-pad" />
                <TextInput style={[styles.input, styles.medidaInput]} placeholder="Pé-dir. (m)" placeholderTextColor={C.cinza} value={peDireito} onChangeText={setPeDireito} keyboardType="decimal-pad" />
              </View>

              <Text style={styles.label}>Incidência de sol no espaço</Text>
              <View style={styles.opcoes}>
                {['Sol da manhã', 'Sol da tarde', 'Luz indireta', 'Sombra'].map((opcaoSol) => (
                  <TouchableOpacity key={opcaoSol} style={[styles.opcaoSol, incidenciaSol === opcaoSol && styles.opcaoAtiva]} onPress={() => setIncidenciaSol(opcaoSol)}>
                    <Text style={[styles.opcaoTexto, incidenciaSol === opcaoSol && styles.opcaoTextoAtivo]}>{opcaoSol}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Orçamento estimado (R$)</Text>
              <TextInput style={styles.input} placeholder="Ex.: 1500,00" placeholderTextColor={C.cinza} value={orcamentoEstimado} onChangeText={setOrcamentoEstimado} keyboardType="decimal-pad" />

              <Text style={styles.label}>Descrição e notas</Text>
              <TextInput style={[styles.input, styles.inputGrande]} placeholder="Anote suas ideias para esse espaço..." placeholderTextColor={C.cinza} value={descricao} onChangeText={setDescricao} multiline textAlignVertical="top" />

              {paletaProjeto.length > 0 && (
                <View style={styles.projetoPaletaBox}>
                  <View style={styles.projetoPaletaCabecalho}>
                    <Text style={styles.projetoPaletaTitulo}>🎨 Paleta de cores</Text>
                    <Text style={styles.projetoPaletaNumero}>PALETA Nº {String(numeroPaletaProjeto || 1).padStart(2, '0')}</Text>
                  </View>
                  {renderPaleta(paletaProjeto)}
                </View>
              )}

              <TouchableOpacity style={styles.botaoPrincipal} onPress={salvarProjetoForm} activeOpacity={0.9}>
                <Text style={styles.botaoPrincipalTexto}>{editandoId ? 'Salvar alterações' : '+ Salvar planejamento'}</Text>
              </TouchableOpacity>

              {editandoId && (
                <TouchableOpacity style={styles.cancelarEdicao} onPress={cancelarEdicao}>
                  <Text style={styles.cancelarEdicaoTexto}>Cancelar edição</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.listaTopo}>
              <Text style={styles.listaTitulo}>Seus planejamentos</Text>
              <Text style={styles.listaDescricao}>{projetos.length} projeto(s) salvo(s)</Text>
            </View>

            {projetos.length === 0 ? (
              <View style={styles.vazio}>
                <Text style={styles.vazioEmoji}>✦</Text>
                <Text style={styles.vazioTitulo}>Ainda não há projetos por aqui.</Text>
                <Text style={styles.vazioTexto}>Use o formulário acima para registrar seu primeiro planejamento.</Text>
              </View>
            ) : (
              projetos.map((item) => {
                const aberto = projetoSelecionado === item.id;
                const tarefas = item.tarefas || [];
                const orcEstimado = Number(item.orcamento?.estimado) || 0;
                const gastos = item.orcamento?.gastos || [];
                const totalGasto = gastos.reduce((acc, g) => acc + (Number(g.valor) || 0), 0);
                const saldoRestante = orcEstimado - totalGasto;
                const largNum = parseFloat((item.medidas?.largura || '').replace(',', '.'));
                const compNum = parseFloat((item.medidas?.comprimento || '').replace(',', '.'));
                const areaCalculada = !Number.isNaN(largNum) && !Number.isNaN(compNum) && largNum > 0 && compNum > 0 ? (largNum * compNum).toFixed(2) : null;
                const plantasVinc = item.plantasVinculadas || [];

                return (
                  <View key={item.id} style={styles.projetoCard}>
                    <TouchableOpacity style={styles.projetoTopoToque} activeOpacity={0.9} onPress={() => { setProjetoSelecionado(aberto ? null : item.id); setSeletorPlantaProjetoId(null); }}>
                      <View style={styles.projetoNumero}><Text style={styles.projetoNumeroTexto}>✳</Text></View>
                      <View style={styles.projetoInfo}>
                        <View style={styles.projetoCabecalhoCard}>
                          <Text style={styles.projetoNome}>{item.nome}</Text>
                          <View style={styles.ambienteBadge}><Text style={styles.projetoAmbiente}>{item.ambiente}</Text></View>
                        </View>
                        {!aberto && <Text style={styles.verDetalhes}>Toque para abrir checklist, orçamento e medidas →</Text>}
                      </View>
                    </TouchableOpacity>

                    {aberto && (
                      <View style={styles.projetoConteudoExpandido}>
                        <Text style={styles.projetoDescricao}>{item.descricao || 'Nenhuma descrição adicionada.'}</Text>
                        {!!item.inspiracao && <Text style={styles.projetoInspiracao}>Inspiração: {item.inspiracao}</Text>}

                        <View style={styles.subBlocoProjeto}>
                          <Text style={styles.subBlocoTitulo}>📐 MEDIDAS & ILUMINAÇÃO</Text>
                          <View style={styles.medidasResumoLinha}>
                            {(item.medidas?.largura || item.medidas?.comprimento) && (
                              <View style={styles.infoChip}>
                                <Text style={styles.infoChipTexto}>{item.medidas?.largura || '?'}m × {item.medidas?.comprimento || '?'}m{areaCalculada ? ` (${areaCalculada} m²)` : ''}</Text>
                              </View>
                            )}
                            {!!item.medidas?.peDireito && <View style={styles.infoChip}><Text style={styles.infoChipTexto}>Pé-direito: {item.medidas.peDireito}m</Text></View>}
                            <View style={styles.infoChip}><Text style={styles.infoChipTexto}>☀ {item.medidas?.sol || 'Luz indireta'}</Text></View>
                          </View>
                        </View>

                        <View style={styles.subBlocoProjeto}>
                          <View style={styles.subBlocoCabecalho}>
                            <Text style={styles.subBlocoTitulo}>☑ CHECKLIST DE TAREFAS & COMPRAS</Text>
                            <Text style={styles.subBlocoContador}>{tarefas.filter((t) => t.concluida).length}/{tarefas.length}</Text>
                          </View>

                          <View style={styles.linhaAdicionarItem}>
                            <TextInput style={[styles.input, styles.inputFlex]} placeholder="Ex.: Comprar vasos de barro..." placeholderTextColor={C.cinza} value={novaTarefaTexto} onChangeText={setNovaTarefaTexto} />
                            <TouchableOpacity style={styles.botaoMiniAdicionar} onPress={() => adicionarTarefaProjeto(item.id)}>
                              <Text style={styles.botaoMiniAdicionarTexto}>+</Text>
                            </TouchableOpacity>
                          </View>

                          {tarefas.length === 0 ? (
                            <Text style={styles.textoVazioMini}>Nenhuma tarefa adicionada ainda.</Text>
                          ) : (
                            tarefas.map((tarefa) => (
                              <View key={tarefa.id} style={styles.checklistItem}>
                                <TouchableOpacity style={styles.checklistToque} onPress={() => alternarTarefaProjeto(item.id, tarefa.id)}>
                                  <View style={[styles.checkbox, tarefa.concluida && styles.checkboxAtivo]}>
                                    {tarefa.concluida && <Text style={styles.checkboxCheck}>✓</Text>}
                                  </View>
                                  <Text style={[styles.checklistTexto, tarefa.concluida && styles.checklistTextoConcluido]}>{tarefa.texto}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => removerTarefaProjeto(item.id, tarefa.id)}>
                                  <Text style={styles.removerMiniTexto}>×</Text>
                                </TouchableOpacity>
                              </View>
                            ))
                          )}
                        </View>

                        <View style={styles.subBlocoProjeto}>
                          <Text style={styles.subBlocoTitulo}>💰 CONTROLE DE ORÇAMENTO</Text>
                          <View style={styles.orcamentoResumoBox}>
                            <View style={styles.orcamentoCol}><Text style={styles.orcamentoLabel}>Estimado</Text><Text style={styles.orcamentoValor}>{formatarMoeda(orcEstimado)}</Text></View>
                            <View style={styles.orcamentoCol}><Text style={styles.orcamentoLabel}>Gasto</Text><Text style={styles.orcamentoValor}>{formatarMoeda(totalGasto)}</Text></View>
                            {orcEstimado > 0 && (
                              <View style={styles.orcamentoCol}>
                                <Text style={styles.orcamentoLabel}>Saldo</Text>
                                <Text style={[styles.orcamentoValor, saldoRestante < 0 && { color: C.erroTexto }]}>{formatarMoeda(saldoRestante)}</Text>
                              </View>
                            )}
                          </View>

                          <View style={styles.linhaAdicionarItem}>
                            <TextInput style={[styles.input, { flex: 2 }]} placeholder="Item (ex.: Tinta)" placeholderTextColor={C.cinza} value={novoGastoNome} onChangeText={setNovoGastoNome} />
                            <TextInput style={[styles.input, { flex: 1 }]} placeholder="R$ 0,00" placeholderTextColor={C.cinza} value={novoGastoValor} onChangeText={setNovoGastoValor} keyboardType="decimal-pad" />
                            <TouchableOpacity style={styles.botaoMiniAdicionar} onPress={() => adicionarGastoProjeto(item.id)}>
                              <Text style={styles.botaoMiniAdicionarTexto}>+</Text>
                            </TouchableOpacity>
                          </View>

                          {gastos.map((gasto) => (
                            <View key={gasto.id} style={styles.gastoItem}>
                              <Text style={styles.gastoDescricao}>{gasto.descricao}</Text>
                              <View style={styles.gastoDireita}>
                                <Text style={styles.gastoValor}>{formatarMoeda(gasto.valor)}</Text>
                                <TouchableOpacity onPress={() => removerGastoProjeto(item.id, gasto.id)}>
                                  <Text style={styles.removerMiniTexto}>×</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}
                        </View>

                        <View style={styles.subBlocoProjeto}>
                          <View style={styles.subBlocoCabecalho}>
                            <Text style={styles.subBlocoTitulo}>🌿 PLANTAS DO PROJETO ({plantasVinc.length})</Text>
                            <TouchableOpacity style={styles.botaoVincularPlanta} onPress={() => setSeletorPlantaProjetoId(seletorPlantaProjetoId === item.id ? null : item.id)}>
                              <Text style={styles.botaoVincularPlantaTexto}>{seletorPlantaProjetoId === item.id ? 'Fechar catálogo' : '+ Vincular planta'}</Text>
                            </TouchableOpacity>
                          </View>

                          {seletorPlantaProjetoId === item.id && (
                            <View style={styles.seletorPlantasBox}>
                              <Text style={styles.seletorPlantasAjuda}>Toque nas espécies do seu catálogo para anexar ou remover deste projeto:</Text>
                              <View style={styles.chipsWrap}>
                                {plantas.map((plantaCat) => {
                                  const sel = plantasVinc.some((p) => String(p.id) === String(plantaCat.id));
                                  return (
                                    <TouchableOpacity key={plantaCat.id} style={[styles.plantaChipSeletor, sel && styles.plantaChipSeletorAtivo]} onPress={() => alternarPlantaNoProjeto(item.id, plantaCat)}>
                                      <Text style={[styles.plantaChipSeletorTexto, sel && styles.plantaChipSeletorTextoAtivo]}>{sel ? '✓ ' : '+ '}{plantaCat.nome}</Text>
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>
                            </View>
                          )}

                          {plantasVinc.length === 0 ? (
                            <Text style={styles.textoVazioMini}>Nenhuma planta vinculada a este ambiente.</Text>
                          ) : (
                            <View style={styles.chipsWrap}>
                              {plantasVinc.map((pv) => (
                                <View key={pv.id} style={styles.infoChip}><Text style={styles.infoChipTexto}>❧ {pv.nome}</Text></View>
                              ))}
                            </View>
                          )}
                        </View>

                        {!!item.paleta?.length && (
                          <View style={styles.projetoPaletaSalva}>
                            <Text style={styles.projetoPaletaTitulo}>🎨 Paleta nº {String(item.numeroPaleta || 1).padStart(2, '0')}</Text>
                            {renderPaleta(item.paleta)}
                          </View>
                        )}

                        <View style={styles.acoesLinha}>
                          <TouchableOpacity style={styles.editarBotao} onPress={() => iniciarEdicao(item)}><Text style={styles.editarTexto}>Editar projeto</Text></TouchableOpacity>
                          <TouchableOpacity style={styles.excluirBotao} onPress={() => excluirProjeto(item.id)}><Text style={styles.excluirTexto}>Excluir projeto</Text></TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            )}

            <View style={styles.espacoFinal} />
          </>
        )}

        {tela === 'inspiracoes' && (
          <>
            {renderCabecalho('REFERÊNCIAS & IDEIAS')}
            {renderTituloSecao({ etiqueta: 'REPERTÓRIO VISUAL', titulo: 'Inspirações', descricao: 'Ideias para observar, adaptar e levar para seus projetos.' })}

            <View style={styles.buscaContainer}>
              <TextInput style={styles.buscaInput} placeholder="⌕  Buscar referências..." placeholderTextColor={C.cinza} value={busca} onChangeText={setBusca} />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categorias} contentContainerStyle={styles.categoriasConteudo}>
              {['Todos', 'Interiores', 'Paisagismo', 'Plantas'].map((item) => (
                <TouchableOpacity key={item} style={[styles.categoriaBotao, categoria === item && styles.categoriaAtiva]} onPress={() => setCategoria(item)}>
                  <Text style={[styles.categoriaTexto, categoria === item && styles.categoriaTextoAtivo]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.secao}>
              {filtradas.length === 0 ? (
                <View style={styles.vazio}>
                  <Text style={styles.vazioTitulo}>Nenhuma referência encontrada.</Text>
                  <Text style={styles.vazioTexto}>Tente outro termo ou categoria.</Text>
                </View>
              ) : (
                filtradas.map((item) => {
                  const selecionada = inspiracaoSelecionada === item.simbolo;
                  return (
                    <View key={item.simbolo} style={styles.inspiracaoCard}>
                      <TouchableOpacity activeOpacity={0.9} onPress={() => setInspiracaoSelecionada(selecionada ? null : item.simbolo)}>
                        <View style={styles.inspiracaoImagemContainer}>
                          <Image source={{ uri: item.imagem }} style={styles.inspiracaoImagem} resizeMode="cover" />
                          <View style={styles.inspiracaoSeloImagem}><Text style={styles.inspiracaoSeloTexto}>{item.categoria.toUpperCase()}</Text></View>
                          <View style={styles.inspiracaoNumeroImagem}><Text style={styles.inspiracaoNumeroImagemTexto}>{item.simbolo}</Text></View>
                        </View>

                        <View style={styles.inspiracaoFaixa}>
                          <Text style={styles.inspiracaoCategoria}>{item.ambiente || item.categoria}</Text>
                          <Text style={styles.inspiracaoCategoria}>↗ VER IDEIAS</Text>
                        </View>

                        <Text style={styles.inspiracaoTitulo}>{item.titulo}</Text>
                        <Text style={styles.inspiracaoDescricao}>{item.descricao}</Text>
                        <Text style={styles.inspiracaoToque}>{selecionada ? 'Toque para recolher ↑' : 'Toque para ver mais detalhes →'}</Text>
                      </TouchableOpacity>

                      {selecionada && (
                        <View style={styles.inspiracaoDetalhes}>
                          <Text style={styles.inspiracaoDetalhesTexto}>
                            {item.categoria === 'Paisagismo'
                              ? 'Uma ideia prática para deixar sua área externa mais bonita, verde e gostosa de aproveitar.'
                              : item.categoria === 'Plantas'
                              ? 'Um jeito leve de trazer a natureza para perto, respeitando a luz e o espaço de cada planta.'
                              : 'Uma inspiração para deixar o ambiente bonito, confortável e com a sua personalidade.'}
                          </Text>

                          <Text style={styles.inspiracaoSecaoTitulo}>🎨 CORES PARA EXPERIMENTAR</Text>
                          <View style={styles.inspiracaoPaleta}>
                            {item.paleta.map((cor) => (
                              <View key={cor.nome} style={styles.inspiracaoCorItem}>
                                <View style={[styles.inspiracaoAmostra, { backgroundColor: cor.cor }]} />
                                <Text style={styles.inspiracaoCorNome}>{cor.nome}</Text>
                                <Text style={styles.inspiracaoCorHex}>{cor.cor}</Text>
                              </View>
                            ))}
                          </View>

                          {[
                            ['🪑 OBJETOS E MATERIAIS', item.objetos.slice(0, 3)],
                            ['◯ FORMAS E COMPOSIÇÃO', item.formas.slice(0, 2)],
                            ['☀️ AR E CONFORTO', item.circulacao.slice(0, 2)],
                            ['🌿 PLANTINHAS QUE COMBINAM', item.plantas.slice(0, 3)],
                          ].map(([tituloBloco, lista]) => (
                            <View key={tituloBloco} style={styles.inspiracaoBlocoIdeia}>
                              <Text style={styles.inspiracaoSecaoTitulo}>{tituloBloco}</Text>
                              <Text style={styles.inspiracaoResumo}>{lista.join(' • ')}</Text>
                            </View>
                          ))}

                          <Text style={styles.inspiracaoNota}>
                            Escolha o que combina com seu espaço e adapte sem medo. O mais importante é ficar bonito e funcionar no dia a dia.
                          </Text>

                          <TouchableOpacity
                            style={styles.inspiracaoUsarBotao}
                            onPress={() => {
                              setNome(item.titulo);
                              setAmbiente(item.ambiente || (item.categoria === 'Paisagismo' ? 'Jardim' : item.categoria === 'Plantas' ? 'Ambiente interno' : 'Interiores'));
                              setDescricao(`${item.descricao}\n\nObjetos: ${item.objetos.slice(0, 3).join(', ')}.\nFormas: ${item.formas.slice(0, 2).join(', ')}.\nConforto: ${item.circulacao.slice(0, 2).join(', ')}.\nPlantas: ${item.plantas.slice(0, 3).join(', ')}.`);
                              setPaletaProjeto(item.paleta);
                              setNumeroPaletaProjeto(item.numeroPaleta);
                              setInspiracaoProjeto(item.titulo);
                              setEditandoId(null);
                              setInspiracaoSelecionada(null);
                              navegar('projetos');
                            }}
                          >
                            <Text style={styles.inspiracaoUsarTexto}>Usar esta ideia no meu projeto →</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>

            {renderRodape()}
          </>
        )}

        {tela === 'plantas' && (
          <>
            {renderCabecalho('BOTÂNICA & CUIDADOS')}

            <View style={styles.plantasConteudo}>
              <TouchableOpacity style={styles.voltar} onPress={() => navegar('inicio')}>
                <Text style={styles.voltarTexto}>← Voltar ao início</Text>
              </TouchableOpacity>

              <Text style={styles.etiqueta}>DESCUBRA O MUNDO VERDE</Text>
              <Text style={styles.plantasTitulo}>Universo das plantas</Text>
              <Text style={styles.descricaoTopo}>Conheça espécies, acompanhe a rega, verifique segurança para pets e registre o diário de crescimento.</Text>

              <View style={styles.plantasHero}>
                <View style={styles.heroCirculoDecorativo} />
                <Text style={styles.plantasHeroEmoji}>🌿</Text>
                <Text style={styles.plantasHeroTitulo}>Um novo jeito de cultivar vida.</Text>
                <Text style={styles.plantasHeroDescricao}>Pequenos detalhes verdes podem transformar qualquer ambiente em um lugar especial.</Text>
              </View>

              <Text style={styles.plantasSecaoTitulo}>Encontre sua planta</Text>
              <TextInput style={styles.buscaInput} placeholder="⌕  Buscar plantas..." placeholderTextColor={C.cinza} value={buscaPlanta} onChangeText={setBuscaPlanta} />

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categorias}>
                {['Todas', 'Pet Friendly', 'Internas', 'Externas', 'Fáceis de cuidar'].map((item) => (
                  <TouchableOpacity key={item} style={[styles.filtro, categoriaAtiva === item && styles.filtroAtivo]} onPress={() => setCategoriaAtiva(item)}>
                    <Text style={[styles.filtroTexto, categoriaAtiva === item && styles.filtroTextoAtivo]}>{item === 'Pet Friendly' ? '🐾 Pet Friendly' : item}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.listaTopoSemMargem}>
                <View>
                  <Text style={styles.listaTitulo}>Espécies em destaque</Text>
                  <Text style={styles.listaDescricao}>Acompanhe regas e cuidados do seu catálogo.</Text>
                </View>
                <View style={styles.contador}><Text style={styles.contadorTexto}>{plantasFiltradas.length}</Text></View>
              </View>

              {plantasFiltradas.length === 0 ? (
                <View style={styles.vazioSemMargem}>
                  <Text style={styles.vazioTitulo}>Nenhuma planta encontrada.</Text>
                  <Text style={styles.vazioTexto}>Tente pesquisar por outro nome ou categoria.</Text>
                </View>
              ) : (
                <View style={styles.grade}>
                  {plantasFiltradas.map((planta) => {
                    const statusRega = calcularStatusRega(planta);
                    const diarioAberto = plantaDiarioAbertaId === planta.id;
                    const notasDiario = planta.diario || [];

                    return (
                      <View key={planta.id} style={styles.cardPlanta}>
                        <View style={styles.imagemPlantaWrapper}>
                          <Image source={{ uri: planta.imagem }} style={styles.imagemPlanta} resizeMode="cover" />
                          <View style={[styles.petBadge, planta.petFriendly ? styles.petBadgeSegura : styles.petBadgeToxica]}>
                            <Text style={styles.petBadgeTexto}>{planta.petFriendly ? '🐾 Pet Friendly' : '⚠️ Tóxica p/ pets'}</Text>
                          </View>
                        </View>

                        <View style={styles.cardConteudo}>
                          <Text style={styles.plantaCategoria}>{planta.categoria.toUpperCase()}</Text>
                          <Text style={styles.plantaNome}>{planta.nome}</Text>
                          <View style={styles.cuidadoPill}><Text style={styles.cuidado}>☀ {planta.luz}</Text></View>
                          <View style={styles.cuidadoPill}><Text style={styles.cuidado}>💧 {planta.agua}</Text></View>

                          {statusRega && (
                            <View style={[styles.regaStatusBox, statusRega.atrasada && styles.regaStatusAtrasada]}>
                              <Text style={[styles.regaStatusTexto, statusRega.atrasada && { color: C.erroTexto, fontWeight: 'bold' }]}>🗓 {statusRega.texto}</Text>
                            </View>
                          )}

                          <TouchableOpacity style={styles.botaoRegueiHoje} onPress={() => registrarRegaHoje(planta.id)}>
                            <Text style={styles.botaoRegueiHojeTexto}>💧 Reguei hoje</Text>
                          </TouchableOpacity>

                          <TouchableOpacity style={styles.botaoDiario} onPress={() => { setPlantaDiarioAbertaId(diarioAberto ? null : planta.id); setNovaNotaDiario(''); }}>
                            <Text style={styles.botaoDiarioTexto}>📓 Diário ({notasDiario.length}) {diarioAberto ? '↑' : '↓'}</Text>
                          </TouchableOpacity>

                          {diarioAberto && (
                            <View style={styles.diarioBox}>
                              <View style={styles.diarioInputLinha}>
                                <TextInput style={styles.diarioInput} placeholder="Ex.: Adubei hoje" placeholderTextColor={C.cinza} value={novaNotaDiario} onChangeText={setNovaNotaDiario} />
                                <TouchableOpacity style={styles.diarioSalvarBotao} onPress={() => adicionarNotaDiarioPlanta(planta.id)}>
                                  <Text style={styles.diarioSalvarTexto}>+</Text>
                                </TouchableOpacity>
                              </View>
                              {notasDiario.length === 0 ? (
                                <Text style={styles.diarioVazio}>Sem registros ainda.</Text>
                              ) : (
                                notasDiario.map((nota) => (
                                  <View key={nota.id} style={styles.diarioItem}>
                                    <Text style={styles.diarioData}>{nota.data}</Text>
                                    <Text style={styles.diarioTexto}>{nota.texto}</Text>
                                  </View>
                                ))
                              )}
                            </View>
                          )}

                          <TouchableOpacity style={styles.botaoExcluir} onPress={() => excluirPlanta(planta.id)}>
                            <Text style={styles.botaoExcluirTexto}>Remover planta ×</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              <View style={styles.formularioPlantas}>
                <Text style={styles.formEtiqueta}>SUA COLEÇÃO VERDE</Text>
                <Text style={styles.formTitulo}>Adicione uma nova planta</Text>
                <Text style={styles.formDescricao}>Cadastre novas espécies com intervalo de rega e segurança para animais.</Text>

                <Text style={styles.label}>Nome da planta *</Text>
                <TextInput style={styles.input} placeholder="Ex.: Samambaia" placeholderTextColor={C.cinza} value={nomePlanta} onChangeText={setNomePlanta} />

                <Text style={styles.label}>Categoria</Text>
                <View style={styles.opcoes}>
                  {['Internas', 'Externas', 'Fáceis de cuidar'].map((item) => (
                    <TouchableOpacity key={item} style={[styles.opcao, categoriaPlanta === item && styles.opcaoAtiva]} onPress={() => setCategoriaPlanta(item)}>
                      <Text style={[styles.opcaoTexto, categoriaPlanta === item && styles.opcaoTextoAtivo]}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Segurança para pets</Text>
                <View style={styles.opcoes}>
                  {[[true, '🐾 Pet Friendly (Segura)'], [false, '⚠️ Tóxica para pets']].map(([val, label]) => (
                    <TouchableOpacity key={label} style={[styles.opcao, petFriendlyCadastro === val && styles.opcaoAtiva]} onPress={() => setPetFriendlyCadastro(val)}>
                      <Text style={[styles.opcaoTexto, petFriendlyCadastro === val && styles.opcaoTextoAtivo]}>{label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Iluminação *</Text>
                <TextInput style={styles.input} placeholder="Ex.: Luz indireta" placeholderTextColor={C.cinza} value={luz} onChangeText={setLuz} />

                <Text style={styles.label}>Cuidados com a água *</Text>
                <TextInput style={styles.input} placeholder="Ex.: Regar duas vezes por semana" placeholderTextColor={C.cinza} value={agua} onChangeText={setAgua} />

                <Text style={styles.label}>Frequência de rega (em dias)</Text>
                <TextInput style={styles.input} placeholder="Ex.: 4" placeholderTextColor={C.cinza} value={intervaloRega} onChangeText={setIntervaloRega} keyboardType="number-pad" />

                <Text style={styles.label}>Link da imagem</Text>
                <TextInput style={styles.input} placeholder="https://..." placeholderTextColor={C.cinza} value={imagem} onChangeText={setImagem} keyboardType="url" autoCapitalize="none" autoCorrect={false} />
                <Text style={styles.ajudaImagem}>Se não informar uma imagem, será usada uma imagem padrão.</Text>

                {!!imagem.trim() && <Image source={{ uri: imagem.trim() }} style={styles.previaImagem} resizeMode="cover" />}

                <TouchableOpacity style={styles.botaoCriar} onPress={adicionarPlanta} activeOpacity={0.9}>
                  <Text style={styles.botaoCriarTexto}>+ Adicionar planta</Text>
                </TouchableOpacity>
              </View>

              {renderRodape()}
            </View>
          </>
        )}

        {tela === 'perfil' && (
          <>
            {renderCabecalho('SUA CONTA')}

            <View style={styles.perfilTopo}>
              <View style={styles.perfilAvatarAnel}>
                <View style={styles.perfilAvatar}><Text style={styles.perfilAvatarTexto}>{inicialUsuario}</Text></View>
              </View>
              <Text style={styles.perfilNome}>{usuario.nome || 'Lotus'}</Text>
              {!!usuario.email && <Text style={styles.perfilEmail}>{usuario.email}</Text>}
              <View style={styles.perfilTag}><Text style={styles.perfilTagTexto}>PAISAGISMO & INTERIORES</Text></View>
            </View>

            <View style={styles.perfilCard}>
              <Text style={styles.etiqueta}>PREFERÊNCIAS</Text>
              <View style={styles.temaLinha}>
                <View style={styles.temaInfo}>
                  <Text style={styles.temaTitulo}>{modoNoturno ? '🌙  Modo noturno' : '☀️  Modo claro'}</Text>
                  <Text style={styles.temaDescricao}>{modoNoturno ? 'Interface escura ativada para maior conforto visual.' : 'Ative o tema escuro para usar o app à noite.'}</Text>
                </View>
                <Switch value={modoNoturno} onValueChange={alternarModoNoturno} trackColor={{ false: C.areiaEscura, true: C.verde }} thumbColor={modoNoturno ? '#121613' : '#FFFFFF'} />
              </View>
            </View>

            <View style={styles.perfilCard}>
              <Text style={styles.etiqueta}>SEU ESPAÇO DE CRIAÇÃO</Text>
              <Text style={styles.perfilTitulo}>Um pouco sobre o Lotus</Text>
              <Text style={styles.perfilTexto}>
                O Lotus reúne ferramentas e referências para ajudar no planejamento de ambientes e na valorização dos espaços por meio do paisagismo e do design de interiores.
              </Text>
              <View style={styles.perfilEstatistica}>
                <View><Text style={styles.perfilNumero}>{projetos.length}</Text><Text style={styles.perfilLegenda}>Projetos registrados</Text></View>
                <View style={styles.resumoLinha} />
                <View><Text style={styles.perfilNumero}>{plantas.length}</Text><Text style={styles.perfilLegenda}>Espécies no catálogo</Text></View>
              </View>
            </View>

            <View style={styles.perfilCard}>
              <Text style={styles.etiqueta}>NAVEGAÇÃO RÁPIDA</Text>
              {[['inicio', 'Página inicial'], ['projetos', 'Meus projetos'], ['inspiracoes', 'Inspirações'], ['plantas', 'Catálogo de plantas']].map(([destino, texto], idx, arr) => (
                <TouchableOpacity key={destino} style={[styles.perfilLink, idx === arr.length - 1 && { borderBottomWidth: 0 }]} onPress={() => navegar(destino)}>
                  <Text style={styles.perfilLinkTexto}>{texto}</Text>
                  <Text style={styles.seta}>↗</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ paddingHorizontal: 20 }}>
              <TouchableOpacity style={styles.botaoExcluirPerfil} onPress={sairDaConta} activeOpacity={0.85}>
                <Text style={styles.botaoExcluirPerfilTexto}>Sair da conta</Text>
              </TouchableOpacity>
            </View>

            {renderRodape()}
          </>
        )}
      </ScrollView>

      <View style={styles.navWrapper}>
        <View style={styles.nav}>
          {paginas.map((pagina) => {
            const ativo = tela === pagina.id;
            return (
              <TouchableOpacity key={pagina.id} style={[styles.navItem, ativo && styles.navItemAtivo]} onPress={() => navegar(pagina.id)} activeOpacity={0.8}>
                <Text style={[styles.navIcone, ativo && styles.navAtivo]}>{pagina.simbolo}</Text>
                <Text style={[styles.navTexto, ativo && styles.navAtivo]}>{pagina.nome}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (C, modoNoturno) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.fundo },
    scrollCentralizado: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingBottom: 16 },
    loadingContainer: { flex: 1, backgroundColor: C.fundo, alignItems: 'center', justifyContent: 'center' },
    header: { paddingHorizontal: 24, paddingTop: Platform.OS === 'android' ? 38 : 18, paddingBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerLegenda: { color: C.marrom, fontSize: 9, letterSpacing: 2.2, fontWeight: '700' },
    logo: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 38, fontWeight: 'bold', letterSpacing: -1 },
    ponto: { color: C.marrom },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.botaoPrimarioFundo, alignItems: 'center', justifyContent: 'center', ...SOMBRA_SUAVE },
    avatarTexto: { color: C.botaoPrimarioTexto, fontFamily: FONTE_SERIFA, fontSize: 17, fontWeight: 'bold' },

    authScroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
    authHero: { backgroundColor: C.heroFundo, padding: 28, borderRadius: 22, marginBottom: 16, overflow: 'hidden', maxWidth: 500, width: '100%', alignSelf: 'center', ...SOMBRA_SUAVE },
    authLogo: { color: C.heroTitulo, fontFamily: FONTE_SERIFA, fontSize: 42, fontWeight: 'bold', letterSpacing: -1, marginBottom: 8 },
    authPonto: { color: C.areiaEscura },
    authSubtitulo: { color: C.heroSubtitulo, fontSize: 13, lineHeight: 20, maxWidth: 320 },
    authCard: { backgroundColor: C.branco, padding: 24, borderRadius: 22, borderWidth: 1, borderColor: C.linha, maxWidth: 500, width: '100%', alignSelf: 'center', ...SOMBRA_SUAVE },
    authAbas: { flexDirection: 'row', backgroundColor: C.fundoSecundario, borderRadius: 14, padding: 4, marginBottom: 8 },
    authAba: { flex: 1, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
    authAbaAtiva: { backgroundColor: C.botaoPrimarioFundo },
    authAbaTexto: { color: C.textoSuave, fontSize: 13, fontWeight: '600' },
    authAbaTextoAtivo: { color: C.botaoPrimarioTexto, fontWeight: 'bold' },
    authErroBox: { backgroundColor: C.erroFundo, padding: 12, borderRadius: 12, marginTop: 8 },
    authErroTexto: { color: C.erroTexto, fontSize: 12, fontWeight: '600' },
    labelLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15, marginBottom: 7 },
    mostrarSenhaTexto: { color: C.marrom, fontSize: 12, fontWeight: '700' },
    authTrocaLink: { marginTop: 18, alignItems: 'center' },
    authTrocaTexto: { color: C.textoSuave, fontSize: 12 },
    authTrocaDestaque: { color: C.verde, fontWeight: 'bold' },

    hero: { backgroundColor: C.heroFundo, marginHorizontal: 20, padding: 28, minHeight: 315, borderRadius: 24, justifyContent: 'center', overflow: 'hidden', ...SOMBRA_SUAVE },
    heroCirculoDecorativo: { position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: 'rgba(255,255,255,0.05)', top: -60, right: -40 },
    heroEtiqueta: { color: C.heroEtiqueta, fontSize: 9, letterSpacing: 2.2, fontWeight: '700', marginBottom: 16 },
    heroTitulo: { color: C.heroTitulo, fontFamily: FONTE_SERIFA, fontSize: 32, lineHeight: 40, fontWeight: '600', maxWidth: 340 },
    heroDescricao: { color: C.heroSubtitulo, fontSize: 13, lineHeight: 21, marginTop: 14, maxWidth: 330 },
    heroBotao: { backgroundColor: C.heroBotaoFundo, paddingVertical: 14, paddingHorizontal: 22, borderRadius: 14, alignSelf: 'flex-start', marginTop: 24 },
    heroBotaoTexto: { color: C.heroBotaoTexto, fontSize: 13, fontWeight: 'bold' },
    heroDecoracao: { position: 'absolute', color: '#FFFFFF', opacity: 0.07, fontFamily: FONTE_SERIFA, fontSize: 82, right: 12, bottom: 2, fontWeight: 'bold' },

    resumo: { marginHorizontal: 20, marginTop: 18, paddingVertical: 20, borderRadius: 20, borderWidth: 1, borderColor: C.linha, backgroundColor: C.branco, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', ...SOMBRA_SUAVE },
    resumoItem: { alignItems: 'center', flex: 1 },
    resumoBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.verdeClaro, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    resumoBadgeTexto: { color: C.verde, fontSize: 14 },
    resumoNumero: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 26, fontWeight: 'bold' },
    resumoLegenda: { color: C.textoSuave, fontSize: 11, marginTop: 3 },
    resumoLinha: { width: 1, height: 46, backgroundColor: C.linha },

    secao: { marginTop: 30, paddingHorizontal: 20 },
    etiqueta: { color: C.marrom, fontSize: 9, letterSpacing: 2.2, fontWeight: '700' },
    tituloSecaoTexto: { color: C.texto, fontFamily: FONTE_SERIFA, fontSize: 24, fontWeight: 'bold', marginTop: 6, marginBottom: 16 },
    tituloSecao: { paddingHorizontal: 22, paddingTop: 6, paddingBottom: 22 },
    tituloGrande: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 34, fontWeight: 'bold', marginTop: 6 },
    descricaoTopo: { color: C.textoSuave, fontSize: 13, lineHeight: 20, marginTop: 8 },

    menuCard: { backgroundColor: C.branco, padding: 18, borderRadius: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: C.linha, ...SOMBRA_SUAVE },
    menuNumeroBadge: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.verdeClaro, alignItems: 'center', justifyContent: 'center' },
    menuNumero: { color: C.verde, fontSize: 13, fontWeight: 'bold' },
    menuInfo: { flex: 1, marginLeft: 14 },
    menuTitulo: { color: C.verde, fontSize: 16, fontWeight: 'bold' },
    menuDescricao: { color: C.textoSuave, fontSize: 12, marginTop: 3 },
    setaCirculo: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.fundo, alignItems: 'center', justifyContent: 'center' },
    seta: { color: C.marrom, fontSize: 17, fontWeight: 'bold' },

    dica: { marginHorizontal: 20, marginTop: 22, padding: 24, borderRadius: 22, backgroundColor: C.areia, borderWidth: 1, borderColor: C.areiaEscura },
    dicaTopo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dicaIcone: { color: C.marrom, fontSize: 14 },
    dicaTitulo: { color: C.dicaTitulo, fontFamily: FONTE_SERIFA, fontSize: 20, fontWeight: 'bold', lineHeight: 28, marginTop: 10 },
    dicaTexto: { color: C.texto, fontSize: 13, lineHeight: 21, marginTop: 9 },

    formulario: { backgroundColor: C.branco, marginHorizontal: 20, padding: 22, borderRadius: 22, borderWidth: 1, borderColor: C.linha, ...SOMBRA_SUAVE },
    formEtiqueta: { color: C.marrom, fontSize: 9, letterSpacing: 2.2, fontWeight: '700' },
    formTitulo: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 23, fontWeight: 'bold', marginTop: 6, marginBottom: 6 },
    formDescricao: { color: C.textoSuave, fontSize: 12, lineHeight: 19, marginTop: 4 },
    label: { color: C.texto, fontSize: 12, fontWeight: '700', marginTop: 15, marginBottom: 7 },
    input: { backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: C.texto, fontSize: 13 },
    inputGrande: { minHeight: 84 },
    medidasLinha: { flexDirection: 'row', gap: 8 },
    medidaInput: { flex: 1, paddingHorizontal: 10, fontSize: 12 },
    opcaoSol: { backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12 },

    projetoPaletaBox: { marginTop: 16, padding: 13, borderRadius: 12, backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha },
    projetoPaletaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: 10, gap: 6 },
    projetoPaletaTitulo: { color: C.verde, fontSize: 12, fontWeight: 'bold', marginBottom: 7 },
    projetoPaletaNumero: { color: C.marrom, fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
    projetoPaletaLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    projetoPaletaItem: { width: '22%', minWidth: 62, flexGrow: 1 },
    projetoPaletaAmostra: { height: 38, borderRadius: 7, borderWidth: 1, borderColor: 'rgba(128,128,128,0.2)', marginBottom: 5 },
    projetoPaletaNome: { color: C.texto, fontSize: 9, fontWeight: '600' },
    projetoPaletaHex: { color: C.cinza, fontSize: 8, marginTop: 2 },
    projetoPaletaSalva: { marginTop: 12, padding: 10, borderRadius: 10, backgroundColor: C.fundo },
    projetoInspiracao: { color: C.marrom, fontSize: 11, marginTop: 6, fontStyle: 'italic' },

    botaoPrincipal: { backgroundColor: C.botaoPrimarioFundo, paddingVertical: 15, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', marginTop: 22, ...SOMBRA_SUAVE },
    botaoPrincipalTexto: { color: C.botaoPrimarioTexto, fontSize: 13, fontWeight: 'bold', letterSpacing: 0.3 },
    listaTopo: { marginHorizontal: 22, marginTop: 28, marginBottom: 14 },
    listaTopoSemMargem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    listaTitulo: { color: C.texto, fontFamily: FONTE_SERIFA, fontSize: 20, fontWeight: 'bold' },
    listaDescricao: { color: C.textoSuave, fontSize: 12, marginTop: 3 },
    vazio: { backgroundColor: C.areia, marginHorizontal: 20, padding: 28, borderRadius: 20, alignItems: 'center' },
    vazioSemMargem: { backgroundColor: C.areia, padding: 26, borderRadius: 20, alignItems: 'center', marginBottom: 20 },
    vazioEmoji: { fontSize: 24, color: C.marrom, marginBottom: 8 },
    vazioTitulo: { color: C.verde, fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
    vazioTexto: { color: C.textoSuave, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },

    projetoCard: { backgroundColor: C.branco, marginHorizontal: 20, marginBottom: 14, padding: 18, borderRadius: 18, borderWidth: 1, borderColor: C.linha, ...SOMBRA_SUAVE },
    projetoTopoToque: { flexDirection: 'row', alignItems: 'flex-start' },
    projetoNumero: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.verdeClaro, alignItems: 'center', justifyContent: 'center' },
    projetoNumeroTexto: { color: C.verde, fontSize: 20 },
    projetoInfo: { flex: 1, marginLeft: 14 },
    projetoCabecalhoCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
    projetoNome: { color: C.verde, fontSize: 16, fontWeight: 'bold' },
    ambienteBadge: { backgroundColor: C.areia, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    projetoAmbiente: { color: C.marrom, fontSize: 11, fontWeight: '700' },
    projetoDescricao: { color: C.textoSuave, fontSize: 13, lineHeight: 19, marginTop: 10 },
    verDetalhes: { color: C.marrom, fontSize: 11, fontWeight: '600', marginTop: 8 },
    projetoConteudoExpandido: { marginTop: 6 },

    subBlocoProjeto: { marginTop: 14, padding: 13, borderRadius: 14, backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha },
    subBlocoCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    subBlocoTitulo: { color: C.verde, fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 6 },
    subBlocoContador: { color: C.marrom, fontSize: 11, fontWeight: 'bold' },
    medidasResumoLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    infoChip: { backgroundColor: C.verdeClaro, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    infoChipTexto: { color: C.verde, fontSize: 11, fontWeight: '600' },

    linhaAdicionarItem: { flexDirection: 'row', gap: 8, marginTop: 4, marginBottom: 8 },
    inputFlex: { flex: 1, paddingVertical: 9, fontSize: 12 },
    botaoMiniAdicionar: { backgroundColor: C.botaoPrimarioFundo, width: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    botaoMiniAdicionarTexto: { color: C.botaoPrimarioTexto, fontSize: 18, fontWeight: 'bold' },
    textoVazioMini: { color: C.cinza, fontSize: 11, fontStyle: 'italic', marginTop: 2 },

    checklistItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7, borderTopWidth: 1, borderTopColor: C.linha },
    checklistToque: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
    checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: C.verde, alignItems: 'center', justifyContent: 'center' },
    checkboxAtivo: { backgroundColor: C.botaoPrimarioFundo, borderColor: C.botaoPrimarioFundo },
    checkboxCheck: { color: C.botaoPrimarioTexto, fontSize: 12, fontWeight: 'bold' },
    checklistTexto: { color: C.texto, fontSize: 12, flex: 1 },
    checklistTextoConcluido: { textDecorationLine: 'line-through', color: C.cinza },
    removerMiniTexto: { color: C.erroTexto, fontSize: 16, fontWeight: 'bold', paddingHorizontal: 6 },

    orcamentoResumoBox: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.branco, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: C.linha, marginBottom: 8 },
    orcamentoCol: { alignItems: 'center', flex: 1 },
    orcamentoLabel: { color: C.textoSuave, fontSize: 10 },
    orcamentoValor: { color: C.verde, fontSize: 12, fontWeight: 'bold', marginTop: 2 },
    gastoItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.linha },
    gastoDescricao: { color: C.texto, fontSize: 12, flex: 1 },
    gastoDireita: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    gastoValor: { color: C.marrom, fontSize: 12, fontWeight: 'bold' },

    botaoVincularPlanta: { backgroundColor: C.verdeClaro, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    botaoVincularPlantaTexto: { color: C.verde, fontSize: 10, fontWeight: 'bold' },
    seletorPlantasBox: { backgroundColor: C.branco, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: C.linha, marginBottom: 8 },
    seletorPlantasAjuda: { color: C.textoSuave, fontSize: 11, marginBottom: 8 },
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    plantaChipSeletor: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha },
    plantaChipSeletorAtivo: { backgroundColor: C.botaoPrimarioFundo, borderColor: C.botaoPrimarioFundo },
    plantaChipSeletorTexto: { color: C.texto, fontSize: 11 },
    plantaChipSeletorTextoAtivo: { color: C.botaoPrimarioTexto, fontWeight: 'bold' },

    acoesLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
    editarBotao: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10, backgroundColor: C.verdeClaro },
    editarTexto: { color: C.verde, fontSize: 11, fontWeight: 'bold' },
    excluirBotao: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10, backgroundColor: C.erroFundo },
    excluirTexto: { color: C.erroTexto, fontSize: 11, fontWeight: 'bold' },
    cancelarEdicao: { alignItems: 'center', padding: 12, marginTop: 8 },
    cancelarEdicaoTexto: { color: C.marrom, fontSize: 12, fontWeight: 'bold' },

    buscaContainer: { marginHorizontal: 20 },
    buscaInput: { backgroundColor: C.branco, borderRadius: 14, borderWidth: 1, borderColor: C.linha, paddingHorizontal: 16, paddingVertical: 14, color: C.texto, fontSize: 13, ...SOMBRA_SUAVE },
    categorias: { marginTop: 16, marginBottom: 22 },
    categoriasConteudo: { paddingHorizontal: 20, gap: 8 },
    categoriaBotao: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22, backgroundColor: C.areia },
    categoriaAtiva: { backgroundColor: C.botaoPrimarioFundo },
    categoriaTexto: { color: C.texto, fontSize: 12, fontWeight: '600' },
    categoriaTextoAtivo: { color: C.botaoPrimarioTexto },

    inspiracaoCard: { backgroundColor: C.branco, padding: 10, borderRadius: 20, marginBottom: 19, borderWidth: 1, borderColor: C.linha, overflow: 'hidden', ...SOMBRA_SUAVE },
    inspiracaoImagemContainer: { position: 'relative', marginBottom: 13 },
    inspiracaoImagem: { width: '100%', height: 205, borderRadius: 14, backgroundColor: C.verdeClaro },
    inspiracaoSeloImagem: { position: 'absolute', top: 12, left: 12, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(38, 56, 42, 0.92)' },
    inspiracaoSeloTexto: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold', letterSpacing: 1 },
    inspiracaoNumeroImagem: { position: 'absolute', right: 12, bottom: 12, width: 35, height: 35, borderRadius: 18, backgroundColor: modoNoturno ? 'rgba(26, 32, 28, 0.92)' : 'rgba(255, 255, 255, 0.92)', alignItems: 'center', justifyContent: 'center' },
    inspiracaoNumeroImagemTexto: { color: C.verdeEscuro, fontSize: 11, fontWeight: 'bold' },
    inspiracaoToque: { color: C.marrom, fontSize: 11, fontWeight: '600', marginTop: 12 },
    inspiracaoDetalhes: { marginTop: 15, padding: 16, borderRadius: 15, backgroundColor: C.detalhesFundo, borderWidth: 1, borderColor: C.detalhesBorda },
    inspiracaoDetalhesTexto: { color: C.texto, fontSize: 13, lineHeight: 20, marginBottom: 2 },
    inspiracaoSecaoTitulo: { color: C.verde, fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5, marginTop: 13, marginBottom: 8 },
    inspiracaoPaleta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
    inspiracaoCorItem: { width: '23%', minWidth: 66 },
    inspiracaoAmostra: { height: 58, borderRadius: 10, borderWidth: 1, borderColor: C.linha, marginBottom: 5 },
    inspiracaoCorNome: { color: C.texto, fontSize: 10, fontWeight: '700' },
    inspiracaoCorHex: { color: C.cinza, fontSize: 9, marginTop: 3 },
    inspiracaoBlocoIdeia: { marginTop: 3, paddingTop: 2 },
    inspiracaoResumo: { color: C.texto, fontSize: 12, lineHeight: 19 },
    inspiracaoNota: { color: C.marrom, fontSize: 11, lineHeight: 18, marginTop: 12, fontStyle: 'italic' },
    inspiracaoUsarBotao: { backgroundColor: C.botaoPrimarioFundo, paddingVertical: 13, paddingHorizontal: 15, borderRadius: 9, marginTop: 14, alignItems: 'center' },
    inspiracaoUsarTexto: { color: C.botaoPrimarioTexto, fontSize: 12, fontWeight: 'bold' },
    inspiracaoFaixa: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    inspiracaoCategoria: { color: C.verde, fontSize: 9, letterSpacing: 1.2, fontWeight: '700' },
    inspiracaoTitulo: { color: C.verdeEscuro, fontFamily: FONTE_SERIFA, fontSize: 20, fontWeight: 'bold', marginTop: 12 },
    inspiracaoDescricao: { color: C.textoSuave, fontSize: 13, marginTop: 6, lineHeight: 20 },

    plantasConteudo: { paddingHorizontal: 20, paddingBottom: 25 },
    voltar: { marginBottom: 16, alignSelf: 'flex-start', backgroundColor: C.verdeClaro, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    voltarTexto: { color: C.verde, fontSize: 12, fontWeight: 'bold' },
    plantasTitulo: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 32, fontWeight: 'bold', marginTop: 8, marginBottom: 6 },
    plantasHero: { backgroundColor: C.heroFundo, padding: 24, borderRadius: 22, minHeight: 185, justifyContent: 'center', overflow: 'hidden', marginTop: 18, marginBottom: 28, ...SOMBRA_SUAVE },
    plantasHeroEmoji: { fontSize: 28, marginBottom: 10 },
    plantasHeroTitulo: { color: C.heroTitulo, fontFamily: FONTE_SERIFA, fontSize: 23, fontWeight: 'bold', maxWidth: 280 },
    plantasHeroDescricao: { color: C.heroSubtitulo, fontSize: 12, lineHeight: 19, marginTop: 8, maxWidth: 290 },
    plantasSecaoTitulo: { color: C.texto, fontFamily: FONTE_SERIFA, fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
    filtro: { backgroundColor: C.verdeClaro, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22, marginRight: 8 },
    filtroAtivo: { backgroundColor: C.botaoPrimarioFundo },
    filtroTexto: { color: C.verde, fontSize: 12, fontWeight: '600' },
    filtroTextoAtivo: { color: C.botaoPrimarioTexto },
    contador: { backgroundColor: C.botaoPrimarioFundo, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    contadorTexto: { color: C.botaoPrimarioTexto, fontWeight: 'bold', fontSize: 13 },

    grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    cardPlanta: { width: '48%', backgroundColor: C.branco, borderRadius: 18, marginBottom: 15, overflow: 'hidden', borderWidth: 1, borderColor: C.linha, ...SOMBRA_SUAVE },
    imagemPlantaWrapper: { position: 'relative' },
    imagemPlanta: { width: '100%', height: 135, backgroundColor: C.verdeClaro },
    petBadge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
    petBadgeSegura: { backgroundColor: 'rgba(46, 92, 62, 0.92)' },
    petBadgeToxica: { backgroundColor: 'rgba(155, 65, 52, 0.92)' },
    petBadgeTexto: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
    cardConteudo: { padding: 13 },
    plantaCategoria: { color: C.marrom, fontSize: 8, letterSpacing: 1.2, fontWeight: '700' },
    plantaNome: { color: C.verdeEscuro, fontSize: 15, fontWeight: 'bold', marginTop: 4, marginBottom: 8 },
    cuidadoPill: { backgroundColor: C.fundo, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, marginTop: 4 },
    cuidado: { color: C.textoSuave, fontSize: 10 },
    regaStatusBox: { backgroundColor: C.verdeClaro, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, marginTop: 6 },
    regaStatusAtrasada: { backgroundColor: C.erroFundo },
    regaStatusTexto: { color: C.verde, fontSize: 9.5, fontWeight: '600' },
    botaoRegueiHoje: { backgroundColor: C.botaoPrimarioFundo, paddingVertical: 7, borderRadius: 8, alignItems: 'center', marginTop: 8 },
    botaoRegueiHojeTexto: { color: C.botaoPrimarioTexto, fontSize: 10, fontWeight: 'bold' },
    botaoDiario: { backgroundColor: C.areia, paddingVertical: 6, borderRadius: 8, alignItems: 'center', marginTop: 6 },
    botaoDiarioTexto: { color: C.texto, fontSize: 10, fontWeight: '600' },
    diarioBox: { marginTop: 6, padding: 8, borderRadius: 8, backgroundColor: C.fundo, borderWidth: 1, borderColor: C.linha },
    diarioInputLinha: { flexDirection: 'row', gap: 4, marginBottom: 6 },
    diarioInput: { flex: 1, backgroundColor: C.branco, borderWidth: 1, borderColor: C.linha, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, fontSize: 10, color: C.texto },
    diarioSalvarBotao: { backgroundColor: C.botaoPrimarioFundo, width: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
    diarioSalvarTexto: { color: C.botaoPrimarioTexto, fontWeight: 'bold', fontSize: 13 },
    diarioVazio: { color: C.cinza, fontSize: 9.5, fontStyle: 'italic' },
    diarioItem: { borderTopWidth: 1, borderTopColor: C.linha, paddingTop: 4, marginTop: 4 },
    diarioData: { color: C.marrom, fontSize: 8.5, fontWeight: 'bold' },
    diarioTexto: { color: C.texto, fontSize: 10 },
    botaoExcluir: { borderTopWidth: 1, borderTopColor: C.linha, marginTop: 12, paddingTop: 9 },
    botaoExcluirTexto: { color: C.erroTexto, fontSize: 10, fontWeight: '700' },

    formularioPlantas: { backgroundColor: C.formularioPlantasFundo, padding: 22, borderRadius: 22, marginTop: 22, borderWidth: 1, borderColor: C.formularioPlantasBorda },
    opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    opcao: { backgroundColor: C.branco, borderRadius: 20, paddingVertical: 9, paddingHorizontal: 13 },
    opcaoAtiva: { backgroundColor: C.botaoPrimarioFundo },
    opcaoTexto: { color: C.verde, fontSize: 11, fontWeight: '600' },
    opcaoTextoAtivo: { color: C.botaoPrimarioTexto, fontWeight: 'bold' },
    botaoCriar: { backgroundColor: C.botaoPrimarioFundo, padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 22, ...SOMBRA_SUAVE },
    botaoCriarTexto: { color: C.botaoPrimarioTexto, fontSize: 13, fontWeight: 'bold' },
    ajudaImagem: { color: C.textoSuave, fontSize: 11, marginTop: 7, lineHeight: 16 },
    previaImagem: { width: '100%', height: 160, borderRadius: 14, marginTop: 12, backgroundColor: C.branco },

    perfilTopo: { alignItems: 'center', paddingVertical: 24 },
    perfilAvatarAnel: { width: 96, height: 96, borderRadius: 48, borderWidth: 2, borderColor: C.salvia, alignItems: 'center', justifyContent: 'center' },
    perfilAvatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.botaoPrimarioFundo, alignItems: 'center', justifyContent: 'center' },
    perfilAvatarTexto: { color: C.botaoPrimarioTexto, fontFamily: FONTE_SERIFA, fontSize: 34, fontWeight: 'bold' },
    perfilNome: { color: C.verdeEscuro, fontFamily: FONTE_SERIFA, fontSize: 25, fontWeight: 'bold', marginTop: 12 },
    perfilEmail: { color: C.marrom, fontSize: 12, fontWeight: '600', marginTop: 4 },
    perfilTag: { backgroundColor: C.verdeClaro, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 10 },
    perfilTagTexto: { color: C.verde, fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
    perfilCard: { backgroundColor: C.branco, marginHorizontal: 20, padding: 22, borderRadius: 20, marginBottom: 14, borderWidth: 1, borderColor: C.linha, ...SOMBRA_SUAVE },
    temaLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 12 },
    temaInfo: { flex: 1 },
    temaTitulo: { color: C.verdeEscuro, fontFamily: FONTE_SERIFA, fontSize: 18, fontWeight: 'bold' },
    temaDescricao: { color: C.textoSuave, fontSize: 12, lineHeight: 18, marginTop: 4 },
    perfilTitulo: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 20, fontWeight: 'bold', marginTop: 8 },
    perfilTexto: { color: C.textoSuave, fontSize: 13, lineHeight: 20, marginTop: 9 },
    perfilEstatistica: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linha, marginTop: 18, paddingTop: 16 },
    perfilNumero: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 27, fontWeight: 'bold', textAlign: 'center' },
    perfilLegenda: { color: C.textoSuave, fontSize: 11, marginTop: 3 },
    perfilLink: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: C.linha },
    perfilLinkTexto: { color: C.texto, fontSize: 14, fontWeight: '500' },
    botaoExcluirPerfil: { backgroundColor: C.erroFundo, padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 6 },
    botaoExcluirPerfilTexto: { color: C.erroTexto, fontSize: 13, fontWeight: 'bold' },

    rodape: { alignItems: 'center', paddingTop: 34, paddingBottom: 32 },
    rodapeLinha: { width: 40, height: 2, backgroundColor: C.areiaEscura, borderRadius: 2, marginBottom: 18 },
    rodapeLogo: { color: C.verde, fontFamily: FONTE_SERIFA, fontSize: 28, fontWeight: 'bold' },
    rodapeTexto: { color: C.textoSuave, fontSize: 12, marginTop: 4 },
    rodapeFinal: { color: C.marrom, fontSize: 8, letterSpacing: 2, fontWeight: '700', marginTop: 10 },
    espacoFinal: { height: 30 },
    navWrapper: { backgroundColor: C.branco, borderTopWidth: 1, borderTopColor: C.linha, alignItems: 'center' },
    nav: { width: '100%', maxWidth: 680, minHeight: 68, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6 },
    navItem: { alignItems: 'center', justifyContent: 'center', flex: 1, paddingVertical: 6, borderRadius: 14 },
    navItemAtivo: { backgroundColor: C.verdeClaro },
    navIcone: { color: C.cinza, fontSize: 19 },
    navTexto: { color: C.cinza, fontSize: 10, marginTop: 3 },
    navAtivo: { color: C.verde, fontWeight: 'bold' },
  });