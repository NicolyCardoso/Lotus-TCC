import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  salvarProjetos,
  carregarProjetos,
  cadastrarUsuario,
  loginUsuario,
} from './storage';

// ------------------------------------------
// PALETA E TIPOGRAFIA DO APLICATIVO
// ------------------------------------------

const C = {
  fundo: '#F6F4EE',
  fundoSecundario: '#EFECE3',
  branco: '#FFFFFF',
  verde: '#3A5340',
  verdeEscuro: '#273A2C',
  verdeMedio: '#55725B',
  salvia: '#84977D',
  verdeClaro: '#E7EDE0',
  areia: '#ECE3D5',
  areiaEscura: '#DFD2BE',
  marrom: '#9A7556',
  texto: '#2C3128',
  textoSuave: '#676B61',
  cinza: '#8E9187',
  linha: '#E4E1D6',
  erroFundo: '#F8EAE6',
  erroTexto: '#A44E40',
};

const FONTE_SERIFA = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const SOMBRA_SUAVE = Platform.select({
  ios: {
    shadowColor: '#273A2C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
  },
  android: {
    elevation: 3,
  },
  default: {
    boxShadow: '0 8px 24px rgba(39, 58, 44, 0.06)',
  },
});

// ------------------------------------------
// CONTEÚDOS INICIAIS
// ------------------------------------------

const inspiracoes = [
  {
    titulo: 'Natural e acolhedor',
    categoria: 'Interiores',
    descricao: 'Madeira clara, linho cru, fibras naturais e tons terrosos em harmonia.',
    simbolo: '01',
    tag: 'Texturas orgânicas',
    imagem: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=700',
  },
  {
    titulo: 'Jardins pequenos',
    categoria: 'Paisagismo',
    descricao: 'Soluções verticais e vasos em diferentes alturas para varandas compactas.',
    simbolo: '02',
    tag: 'Otimização verde',
    imagem: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=700',
  },
  {
    titulo: 'Minimalismo orgânico',
    categoria: 'Interiores',
    descricao: 'Formas curvas, iluminação difusa e poucos elementos bem escolhidos.',
    simbolo: '03',
    tag: 'Calma visual',
    imagem: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700',
  },
  {
    titulo: 'Verde dentro de casa',
    categoria: 'Plantas',
    descricao: 'Como criar pontos focais botânicos em salas, escritórios e quartos.',
    simbolo: '04',
    tag: 'Urban jungle',
    imagem: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=700',
  },
];

const plantasIniciais = [
  {
    id: '1',
    nome: 'Costela-de-adão',
    categoria: 'Internas',
    luz: 'Luz indireta',
    agua: '1 a 2x por semana',
    imagem: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600',
  },
  {
    id: '2',
    nome: 'Jiboia',
    categoria: 'Fáceis de cuidar',
    luz: 'Meia-sombra',
    agua: 'Solo seco ao toque',
    imagem: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b47?w=600',
  },
  {
    id: '3',
    nome: 'Espada-de-são-jorge',
    categoria: 'Fáceis de cuidar',
    luz: 'Sol ou sombra',
    agua: 'Pouca água',
    imagem: 'https://images.unsplash.com/photo-1593482892290-f54927ae2b3d?w=600',
  },
  {
    id: '4',
    nome: 'Lírio-da-paz',
    categoria: 'Internas',
    luz: 'Luz indireta',
    agua: 'Solo levemente úmido',
    imagem: 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=600',
  },
];

// ------------------------------------------
// APLICATIVO PRINCIPAL
// ------------------------------------------

export default function App() {
  const [tela, setTela] = useState('inicio');

  // Projetos
  const [projetos, setProjetos] = useState([]);
  const [nome, setNome] = useState('');
  const [ambiente, setAmbiente] = useState('');
  const [descricao, setDescricao] = useState('');
  const [projetoSelecionado, setProjetoSelecionado] = useState(null);
  const [editandoId, setEditandoId] = useState(null);

  // Inspirações
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  // Plantas
  const [plantas, setPlantas] = useState(plantasIniciais);
  const [buscaPlanta, setBuscaPlanta] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
  const [nomePlanta, setNomePlanta] = useState('');
  const [categoriaPlanta, setCategoriaPlanta] = useState('Internas');
  const [luz, setLuz] = useState('');
  const [agua, setAgua] = useState('');
  const [imagem, setImagem] = useState('');

  // Conta e autenticação
  const [usuario, setUsuario] = useState(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);
  const [carregandoAuth, setCarregandoAuth] = useState(false);
  const [modoAuth, setModoAuth] = useState('login'); // 'login' | 'cadastro'
  const [nomeCadastro, setNomeCadastro] = useState('');
  const [emailAuth, setEmailAuth] = useState('');
  const [senhaAuth, setSenhaAuth] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroAuth, setErroAuth] = useState('');

  // Restaura a sessão e carrega somente os projetos da conta conectada.
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const sessaoSalva = await AsyncStorage.getItem('@lotus:sessao');
        if (sessaoSalva) {
          const sessao = JSON.parse(sessaoSalva);
          if (sessao?.usuario?.id) {
            setUsuario(sessao.usuario);
            const dados = await carregarProjetos(sessao.usuario.id);
            setProjetos(Array.isArray(dados) ? dados : []);
          }
        }
      } catch (erro) {
        console.error('Erro ao restaurar sessão:', erro);
        await AsyncStorage.removeItem('@lotus:sessao');
      } finally {
        setCarregandoSessao(false);
      }
    }

    restaurarSessao();
  }, []);

  // Atualiza a lista e salva os projetos separados por usuário.
  async function atualizarProjetos(lista) {
    setProjetos(lista);
    if (!usuario?.id) return;

    try {
      await salvarProjetos(lista, usuario.id);
    } catch (erro) {
      console.error('Erro ao salvar projetos:', erro);
    }
  }

  // Realiza o login com os dados salvos no storage.
  async function fazerLogin() {
    if (!emailAuth.trim() || !senhaAuth) {
      setErroAuth('Informe seu e-mail e sua senha.');
      return;
    }

    setCarregandoAuth(true);
    setErroAuth('');

    try {
      const dadosUsuario = await loginUsuario({
        email: emailAuth,
        senha: senhaAuth,
      });

      await AsyncStorage.setItem(
        '@lotus:sessao',
        JSON.stringify({ usuario: dadosUsuario })
      );
      setUsuario(dadosUsuario);

      const projetosSalvos = await carregarProjetos(dadosUsuario.id);
      setProjetos(Array.isArray(projetosSalvos) ? projetosSalvos : []);
      setTela('inicio');
      setEmailAuth('');
      setSenhaAuth('');
      setErroAuth('');
    } catch (erro) {
      setErroAuth(erro.message || 'Não foi possível entrar na conta.');
    } finally {
      setCarregandoAuth(false);
    }
  }

  // Realiza o cadastro de uma nova conta no storage.
  async function cadastrarConta() {
    if (!nomeCadastro.trim() || !emailAuth.trim() || !senhaAuth || !confirmarSenha) {
      setErroAuth('Preencha todos os campos.');
      return;
    }
    if (senhaAuth.length < 8) {
      setErroAuth('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (senhaAuth !== confirmarSenha) {
      setErroAuth('As senhas não coincidem.');
      return;
    }

    setCarregandoAuth(true);
    setErroAuth('');

    try {
      const dadosUsuario = await cadastrarUsuario({
        nome: nomeCadastro,
        email: emailAuth,
        senha: senhaAuth,
      });

      await AsyncStorage.setItem(
        '@lotus:sessao',
        JSON.stringify({ usuario: dadosUsuario })
      );
      setUsuario(dadosUsuario);
      setProjetos([]);
      setTela('inicio');
      setNomeCadastro('');
      setEmailAuth('');
      setSenhaAuth('');
      setConfirmarSenha('');
      setErroAuth('');
    } catch (erro) {
      setErroAuth(erro.message || 'Não foi possível criar a conta.');
    } finally {
      setCarregandoAuth(false);
    }
  }

  function alternarModoAuth(novoModo) {
    setModoAuth(novoModo);
    setErroAuth('');
    setSenhaAuth('');
    setConfirmarSenha('');
    setMostrarSenha(false);
  }

  async function sairDaConta() {
    try {
      await AsyncStorage.removeItem('@lotus:sessao');
    } catch (erro) {
      console.error('Erro ao encerrar sessão:', erro);
    }
    setUsuario(null);
    setProjetos([]);
    setTela('inicio');
    setModoAuth('login');
    setNomeCadastro('');
    setEmailAuth('');
    setSenhaAuth('');
    setConfirmarSenha('');
    setErroAuth('');
  }

  // Cria um novo projeto.
  async function criarProjeto() {
    if (!nome.trim() || !ambiente.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Informe o nome do projeto e o tipo de ambiente.'
      );
      return;
    }

    const novoProjeto = {
      id: Date.now().toString(),
      nome: nome.trim(),
      ambiente: ambiente.trim(),
      descricao: descricao.trim(),
    };

    await atualizarProjetos([...projetos, novoProjeto]);

    setNome('');
    setAmbiente('');
    setDescricao('');

    Alert.alert('Projeto criado', 'Seu planejamento foi salvo.');
  }

  // Preenche o formulário com os dados do projeto escolhido.
  function iniciarEdicao(projeto) {
    setNome(projeto.nome);
    setAmbiente(projeto.ambiente);
    setDescricao(projeto.descricao || '');
    setEditandoId(projeto.id);
  }

  // Salva as alterações feitas no projeto.
  async function salvarEdicao() {
    if (!nome.trim() || !ambiente.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Informe o nome do projeto e o tipo de ambiente.'
      );
      return;
    }

    const listaAtualizada = projetos.map((item) =>
      String(item.id) === String(editandoId)
        ? {
            ...item,
            nome: nome.trim(),
            ambiente: ambiente.trim(),
            descricao: descricao.trim(),
          }
        : item
    );

    await atualizarProjetos(listaAtualizada);

    setNome('');
    setAmbiente('');
    setDescricao('');
    setEditandoId(null);
    setProjetoSelecionado(null);

    Alert.alert('Projeto atualizado', 'Suas alterações foram salvas!');
  }

  // Cancela a edição e limpa o formulário.
  function cancelarEdicao() {
    setNome('');
    setAmbiente('');
    setDescricao('');
    setEditandoId(null);
  }

  // Exclui um projeto depois da confirmação.
  function excluirProjeto(id) {
    const remover = async () => {
      const lista = projetos.filter(
        (item) => String(item.id) !== String(id)
      );

      await atualizarProjetos(lista);
      setProjetoSelecionado(null);

      if (String(editandoId) === String(id)) {
        cancelarEdicao();
      }
    };

    if (Platform.OS === 'web') {
      const confirmar = window.confirm(
        'Deseja realmente excluir este planejamento?'
      );
      if (confirmar) remover();
      return;
    }

    Alert.alert(
      'Excluir projeto',
      'Deseja realmente excluir este planejamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: remover },
      ]
    );
  }

  // Adiciona uma nova planta ao catálogo.
  function adicionarPlanta() {
    if (!nomePlanta.trim() || !luz.trim() || !agua.trim()) {
      Alert.alert(
        'Faltam informações',
        'Preencha o nome, a iluminação e os cuidados com a água.'
      );
      return;
    }

    const enderecoImagem = imagem.trim();

    if (enderecoImagem && !/^https?:\/\/.+/i.test(enderecoImagem)) {
      Alert.alert(
        'Endereço inválido',
        'Informe um link de imagem começando com http:// ou https://.'
      );
      return;
    }

    const novaPlanta = {
      id: Date.now().toString(),
      nome: nomePlanta.trim(),
      categoria: categoriaPlanta,
      luz: luz.trim(),
      agua: agua.trim(),
      imagem:
        enderecoImagem ||
        'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',
    };

    setPlantas((lista) => [...lista, novaPlanta]);

    setNomePlanta('');
    setLuz('');
    setAgua('');
    setImagem('');

    Alert.alert(
      'Planta adicionada!',
      'Sua nova planta foi incluída no catálogo.'
    );
  }

  // Remove uma planta do catálogo.
  function excluirPlanta(id) {
    const remover = () => {
      setPlantas((listaAtual) =>
        listaAtual.filter((planta) => planta.id !== id)
      );
    };

    if (Platform.OS === 'web') {
      const confirmar = window.confirm(
        'Deseja realmente remover esta planta?'
      );
      if (confirmar) remover();
      return;
    }

    Alert.alert(
      'Excluir planta',
      'Deseja realmente remover esta planta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: remover },
      ]
    );
  }

  // Navegação entre as telas.
  function navegar(destino) {
    setTela(destino);
    setProjetoSelecionado(null);
  }

  const inicialUsuario = usuario?.nome
    ? usuario.nome.trim().charAt(0).toUpperCase()
    : 'L';

  // ------------------------------------------
  // BLOCOS REUTILIZÁVEIS
  // ------------------------------------------

  const renderCabecalho = (legenda = 'PAISAGISMO & DESIGN DE INTERIORES') => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navegar('inicio')} activeOpacity={0.8}>
        <Text style={styles.headerLegenda}>{legenda}</Text>
        <Text style={styles.logo}>
          lotus<Text style={styles.ponto}>.</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.avatar}
        onPress={() => navegar('perfil')}
        activeOpacity={0.8}
      >
        <Text style={styles.avatarTexto}>{inicialUsuario}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTituloSecao = ({ etiqueta, titulo, descricao }) => (
    <View style={styles.tituloSecao}>
      {etiqueta ? <Text style={styles.etiqueta}>{etiqueta}</Text> : null}
      <Text style={styles.tituloGrande}>{titulo}</Text>
      {descricao ? <Text style={styles.descricaoTopo}>{descricao}</Text> : null}
    </View>
  );

  const renderRodape = () => (
    <View style={styles.rodape}>
      <View style={styles.rodapeLinha} />
      <Text style={styles.rodapeLogo}>
        lotus<Text style={styles.ponto}>.</Text>
      </Text>
      <Text style={styles.rodapeTexto}>
        Cultive ideias. Transforme espaços.
      </Text>
      <Text style={styles.rodapeFinal}>
        PAISAGISMO & DESIGN DE INTERIORES
      </Text>
    </View>
  );

  // ------------------------------------------
  // CARREGAMENTO DA SESSÃO
  // ------------------------------------------

  if (carregandoSessao) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <Text style={styles.logo}>
          lotus<Text style={styles.ponto}>.</Text>
        </Text>
        <ActivityIndicator
          size="small"
          color={C.verde}
          style={{ marginTop: 14 }}
        />
      </SafeAreaView>
    );
  }

  // ------------------------------------------
  // TELA DE LOGIN & CADASTRO
  // ------------------------------------------

  if (!usuario) {
    const ehCadastro = modoAuth === 'cadastro';

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.authScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.authHero}>
              <View style={styles.heroCirculoDecorativo} />
              <Text style={styles.heroEtiqueta}>
                PAISAGISMO & DESIGN DE INTERIORES
              </Text>
              <Text style={styles.authLogo}>
                lotus<Text style={styles.authPonto}>.</Text>
              </Text>
              <Text style={styles.authSubtitulo}>
                {ehCadastro
                  ? 'Crie sua conta para organizar projetos, referências e seu catálogo botânico.'
                  : 'Entre na sua conta para continuar cultivando seus ambientes.'}
              </Text>
              <Text style={styles.heroDecoracao}>lotus.</Text>
            </View>

            <View style={styles.authCard}>
              <View style={styles.authAbas}>
                <TouchableOpacity
                  style={[
                    styles.authAba,
                    !ehCadastro && styles.authAbaAtiva,
                  ]}
                  onPress={() => alternarModoAuth('login')}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.authAbaTexto,
                      !ehCadastro && styles.authAbaTextoAtivo,
                    ]}
                  >
                    Entrar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.authAba,
                    ehCadastro && styles.authAbaAtiva,
                  ]}
                  onPress={() => alternarModoAuth('cadastro')}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.authAbaTexto,
                      ehCadastro && styles.authAbaTextoAtivo,
                    ]}
                  >
                    Criar conta
                  </Text>
                </TouchableOpacity>
              </View>

              {!!erroAuth && (
                <View style={styles.authErroBox}>
                  <Text style={styles.authErroTexto}>⚠ {erroAuth}</Text>
                </View>
              )}

              {ehCadastro && (
                <>
                  <Text style={styles.label}>Nome completo *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Como gostaria de ser chamado(a)?"
                    placeholderTextColor={C.cinza}
                    value={nomeCadastro}
                    onChangeText={setNomeCadastro}
                    autoCapitalize="words"
                  />
                </>
              )}

              <Text style={styles.label}>E-mail *</Text>
              <TextInput
                style={styles.input}
                placeholder="voce@exemplo.com"
                placeholderTextColor={C.cinza}
                value={emailAuth}
                onChangeText={setEmailAuth}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={styles.labelLinha}>
                <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>
                  Senha *
                </Text>
                <TouchableOpacity
                  onPress={() => setMostrarSenha((prev) => !prev)}
                >
                  <Text style={styles.mostrarSenhaTexto}>
                    {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                placeholder={
                  ehCadastro ? 'Mínimo de 8 caracteres' : 'Digite sua senha'
                }
                placeholderTextColor={C.cinza}
                value={senhaAuth}
                onChangeText={setSenhaAuth}
                secureTextEntry={!mostrarSenha}
              />

              {ehCadastro && (
                <>
                  <Text style={styles.label}>Confirmar senha *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Repita sua senha"
                    placeholderTextColor={C.cinza}
                    value={confirmarSenha}
                    onChangeText={setConfirmarSenha}
                    secureTextEntry={!mostrarSenha}
                  />
                </>
              )}

              <TouchableOpacity
                style={[
                  styles.botaoPrincipal,
                  carregandoAuth && { opacity: 0.7 },
                ]}
                onPress={ehCadastro ? cadastrarConta : fazerLogin}
                disabled={carregandoAuth}
                activeOpacity={0.9}
              >
                {carregandoAuth ? (
                  <ActivityIndicator color={C.branco} />
                ) : (
                  <Text style={styles.botaoPrincipalTexto}>
                    {ehCadastro ? 'Cadastrar e entrar  →' : 'Entrar no Lotus  →'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.authTrocaLink}
                onPress={() =>
                  alternarModoAuth(ehCadastro ? 'login' : 'cadastro')
                }
              >
                <Text style={styles.authTrocaTexto}>
                  {ehCadastro
                    ? 'Já possui cadastro? '
                    : 'Ainda não tem conta? '}
                  <Text style={styles.authTrocaDestaque}>
                    {ehCadastro ? 'Entrar' : 'Criar conta'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ------------------------------------------
  // FILTROS DAS TELAS INTERNAS
  // ------------------------------------------

  const categoriasInspiracoes = ['Todos', 'Interiores', 'Paisagismo', 'Plantas'];
  const filtradas = inspiracoes.filter((item) => {
    const correspondeCategoria =
      categoria === 'Todos' || item.categoria === categoria;
    const correspondeBusca =
      item.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      item.descricao.toLowerCase().includes(busca.toLowerCase());
    return correspondeCategoria && correspondeBusca;
  });

  const categoriasPlantas = [
    'Todas',
    'Internas',
    'Externas',
    'Fáceis de cuidar',
  ];
  const plantasFiltradas = plantas.filter((planta) => {
    const correspondeNome = planta.nome
      .toLowerCase()
      .includes(buscaPlanta.toLowerCase());
    const correspondeCategoria =
      categoriaAtiva === 'Todas' || planta.categoria === categoriaAtiva;
    return correspondeNome && correspondeCategoria;
  });

  const paginas = [
    { id: 'inicio', simbolo: '⌂', nome: 'Início' },
    { id: 'projetos', simbolo: '▤', nome: 'Projetos' },
    { id: 'inspiracoes', simbolo: '◈', nome: 'Ideias' },
    { id: 'plantas', simbolo: '❧', nome: 'Plantas' },
    { id: 'perfil', simbolo: '○', nome: 'Perfil' },
  ];

  // ------------------------------------------
  // RENDERIZAÇÃO PRINCIPAL (LOGADO)
  // ------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollCentralizado}
      >
        {/* TELA INICIAL */}
        {tela === 'inicio' && (
          <>
            {renderCabecalho()}

            <View style={styles.hero}>
              <View style={styles.heroCirculoDecorativo} />
              <Text style={styles.heroEtiqueta}>
                OLÁ, {usuario.nome?.split(' ')[0]?.toUpperCase() || 'BEM-VINDO(A)'}
              </Text>

              <Text style={styles.heroTitulo}>
                Um lugar para suas ideias ganharem forma.
              </Text>

              <Text style={styles.heroDescricao}>
                Planeje ambientes, descubra referências e encontre
                novas maneiras de aproximar a natureza do seu espaço.
              </Text>

              <TouchableOpacity
                style={styles.heroBotao}
                onPress={() => navegar('projetos')}
                activeOpacity={0.9}
              >
                <Text style={styles.heroBotaoTexto}>Meus projetos  →</Text>
              </TouchableOpacity>

              <Text style={styles.heroDecoracao}>lotus.</Text>
            </View>

            <View style={styles.resumo}>
              <TouchableOpacity
                style={styles.resumoItem}
                onPress={() => navegar('projetos')}
                activeOpacity={0.8}
              >
                <View style={styles.resumoBadge}>
                  <Text style={styles.resumoBadgeTexto}>▤</Text>
                </View>
                <Text style={styles.resumoNumero}>
                  {String(projetos.length).padStart(2, '0')}
                </Text>
                <Text style={styles.resumoLegenda}>Projetos salvos</Text>
              </TouchableOpacity>

              <View style={styles.resumoLinha} />

              <TouchableOpacity
                style={styles.resumoItem}
                onPress={() => navegar('plantas')}
                activeOpacity={0.8}
              >
                <View style={styles.resumoBadge}>
                  <Text style={styles.resumoBadgeTexto}>❧</Text>
                </View>
                <Text style={styles.resumoNumero}>
                  {String(plantas.length).padStart(2, '0')}
                </Text>
                <Text style={styles.resumoLegenda}>Espécies no catálogo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.secao}>
              <Text style={styles.etiqueta}>EXPLORE O APLICATIVO</Text>
              <Text style={styles.tituloSecaoTexto}>O que você procura?</Text>

              {[
                {
                  id: 'projetos',
                  numero: '01',
                  titulo: 'Projetos',
                  descricao: 'Organize suas ideias e planejamentos.',
                },
                {
                  id: 'inspiracoes',
                  numero: '02',
                  titulo: 'Inspirações',
                  descricao: 'Referências para seus próximos ambientes.',
                },
                {
                  id: 'plantas',
                  numero: '03',
                  titulo: 'Plantas',
                  descricao: 'Conheça espécies e seus cuidados.',
                },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.menuCard}
                  onPress={() => navegar(item.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.menuNumeroBadge}>
                    <Text style={styles.menuNumero}>{item.numero}</Text>
                  </View>

                  <View style={styles.menuInfo}>
                    <Text style={styles.menuTitulo}>{item.titulo}</Text>
                    <Text style={styles.menuDescricao}>{item.descricao}</Text>
                  </View>

                  <View style={styles.setaCirculo}>
                    <Text style={styles.seta}>↗</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.dica}>
              <View style={styles.dicaTopo}>
                <Text style={styles.dicaIcone}>☀</Text>
                <Text style={styles.etiqueta}>NOTA DE PAISAGISMO</Text>
              </View>

              <Text style={styles.dicaTitulo}>
                Observe a luz antes de escolher suas plantas.
              </Text>

              <Text style={styles.dicaTexto}>
                A iluminação disponível no ambiente influencia
                diretamente no desenvolvimento de cada espécie.
                Antes de escolher, observe como a luz entra no espaço.
              </Text>
            </View>

            {renderRodape()}
          </>
        )}

        {/* TELA DE PROJETOS */}
        {tela === 'projetos' && (
          <>
            {renderCabecalho()}

            {renderTituloSecao({
              etiqueta: 'SEU ESPAÇO, SUAS IDEIAS',
              titulo: 'Projetos',
              descricao: 'Seus planejamentos reunidos em um só lugar.',
            })}

            <View style={styles.formulario}>
              <Text style={styles.formEtiqueta}>
                {editandoId ? 'EDITANDO PLANEJAMENTO' : 'NOVO PLANEJAMENTO'}
              </Text>
              <Text style={styles.formTitulo}>
                {editandoId ? 'Editar projeto' : 'Adicionar projeto'}
              </Text>

              <Text style={styles.label}>Nome do projeto *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: Jardim da varanda"
                placeholderTextColor={C.cinza}
                value={nome}
                onChangeText={setNome}
              />

              <Text style={styles.label}>Tipo de ambiente *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: Sala, quarto, jardim..."
                placeholderTextColor={C.cinza}
                value={ambiente}
                onChangeText={setAmbiente}
              />

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.inputGrande]}
                placeholder="Anote suas ideias para esse espaço..."
                placeholderTextColor={C.cinza}
                value={descricao}
                onChangeText={setDescricao}
                multiline
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={editandoId ? salvarEdicao : criarProjeto}
                activeOpacity={0.9}
              >
                <Text style={styles.botaoPrincipalTexto}>
                  {editandoId ? 'Salvar alterações' : '+ Salvar planejamento'}
                </Text>
              </TouchableOpacity>

              {editandoId && (
                <TouchableOpacity
                  style={styles.cancelarEdicao}
                  onPress={cancelarEdicao}
                >
                  <Text style={styles.cancelarEdicaoTexto}>
                    Cancelar edição
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.listaTopo}>
              <View>
                <Text style={styles.listaTitulo}>Seus planejamentos</Text>
                <Text style={styles.listaDescricao}>
                  {projetos.length} projeto(s) salvo(s)
                </Text>
              </View>
            </View>

            {projetos.length === 0 ? (
              <View style={styles.vazio}>
                <Text style={styles.vazioEmoji}>✦</Text>
                <Text style={styles.vazioTitulo}>
                  Ainda não há projetos por aqui.
                </Text>
                <Text style={styles.vazioTexto}>
                  Use o formulário acima para registrar seu primeiro planejamento.
                </Text>
              </View>
            ) : (
              projetos.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.projetoCard}
                  activeOpacity={0.9}
                  onPress={() =>
                    setProjetoSelecionado(
                      projetoSelecionado === item.id ? null : item.id
                    )
                  }
                >
                  <View style={styles.projetoNumero}>
                    <Text style={styles.projetoNumeroTexto}>✳</Text>
                  </View>

                  <View style={styles.projetoInfo}>
                    <View style={styles.projetoCabecalhoCard}>
                      <Text style={styles.projetoNome}>{item.nome}</Text>
                      <View style={styles.ambienteBadge}>
                        <Text style={styles.projetoAmbiente}>
                          {item.ambiente}
                        </Text>
                      </View>
                    </View>

                    {projetoSelecionado === item.id ? (
                      <>
                        <Text style={styles.projetoDescricao}>
                          {item.descricao || 'Nenhuma descrição adicionada.'}
                        </Text>

                        <View style={styles.acoesLinha}>
                          <TouchableOpacity
                            style={styles.editarBotao}
                            onPress={(e) => {
                              e?.stopPropagation?.();
                              iniciarEdicao(item);
                            }}
                          >
                            <Text style={styles.editarTexto}>
                              Editar projeto
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.excluirBotao}
                            onPress={(e) => {
                              e?.stopPropagation?.();
                              excluirProjeto(item.id);
                            }}
                          >
                            <Text style={styles.excluirTexto}>
                              Excluir projeto
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    ) : (
                      <Text style={styles.verDetalhes}>
                        Toque para ver detalhes →
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}

            <View style={styles.espacoFinal} />
          </>
        )}

        {/* TELA DE INSPIRAÇÕES */}
        {tela === 'inspiracoes' && (
          <>
            {renderCabecalho('REFERÊNCIAS & IDEIAS')}

            {renderTituloSecao({
              etiqueta: 'REPERTÓRIO VISUAL',
              titulo: 'Inspirações',
              descricao: 'Ideias para observar, adaptar e levar para seus projetos.',
            })}

            <View style={styles.buscaContainer}>
              <TextInput
                style={styles.buscaInput}
                placeholder="⌕  Buscar referências..."
                placeholderTextColor={C.cinza}
                value={busca}
                onChangeText={setBusca}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categorias}
              contentContainerStyle={styles.categoriasConteudo}
            >
              {categoriasInspiracoes.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.categoriaBotao,
                    categoria === item && styles.categoriaAtiva,
                  ]}
                  onPress={() => setCategoria(item)}
                >
                  <Text
                    style={[
                      styles.categoriaTexto,
                      categoria === item && styles.categoriaTextoAtivo,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.secao}>
              {filtradas.length === 0 ? (
                <View style={styles.vazio}>
                  <Text style={styles.vazioTitulo}>
                    Nenhuma referência encontrada.
                  </Text>
                  <Text style={styles.vazioTexto}>
                    Tente outro termo ou categoria.
                  </Text>
                </View>
              ) : (
                filtradas.map((item) => (
                  <View key={item.simbolo} style={styles.inspiracaoCard}>
                    <Image
                      source={{ uri: item.imagem }}
                      style={styles.inspiracaoImagem}
                      resizeMode="cover"
                    />
                    <View style={styles.inspiracaoCorpo}>
                      <View style={styles.inspiracaoFaixa}>
                        <View style={styles.inspiracaoBadge}>
                          <Text style={styles.inspiracaoCategoria}>
                            {item.categoria.toUpperCase()}
                          </Text>
                        </View>
                        <Text style={styles.inspiracaoNumero}>
                          {item.simbolo} · {item.tag}
                        </Text>
                      </View>

                      <Text style={styles.inspiracaoTitulo}>{item.titulo}</Text>
                      <Text style={styles.inspiracaoDescricao}>
                        {item.descricao}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            {renderRodape()}
          </>
        )}

        {/* TELA DE PLANTAS */}
        {tela === 'plantas' && (
          <>
            {renderCabecalho('BOTÂNICA & CUIDADOS')}

            <View style={styles.plantasConteudo}>
              <TouchableOpacity
                style={styles.voltar}
                onPress={() => navegar('inicio')}
              >
                <Text style={styles.voltarTexto}>← Voltar ao início</Text>
              </TouchableOpacity>

              <Text style={styles.etiqueta}>DESCUBRA O MUNDO VERDE</Text>
              <Text style={styles.plantasTitulo}>Universo das plantas</Text>
              <Text style={styles.descricaoTopo}>
                Conheça espécies, descubra cuidados e encontre
                a planta ideal para transformar seu espaço.
              </Text>

              <View style={styles.plantasHero}>
                <View style={styles.heroCirculoDecorativo} />
                <Text style={styles.plantasHeroEmoji}>🌿</Text>
                <Text style={styles.plantasHeroTitulo}>
                  Um novo jeito de cultivar vida.
                </Text>
                <Text style={styles.plantasHeroDescricao}>
                  Pequenos detalhes verdes podem transformar
                  qualquer ambiente em um lugar especial.
                </Text>
              </View>

              <Text style={styles.plantasSecaoTitulo}>
                Encontre sua planta
              </Text>

              <TextInput
                style={styles.buscaInput}
                placeholder="⌕  Buscar plantas..."
                placeholderTextColor={C.cinza}
                value={buscaPlanta}
                onChangeText={setBuscaPlanta}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categorias}
              >
                {categoriasPlantas.map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.filtro,
                      categoriaAtiva === item && styles.filtroAtivo,
                    ]}
                    onPress={() => setCategoriaAtiva(item)}
                  >
                    <Text
                      style={[
                        styles.filtroTexto,
                        categoriaAtiva === item && styles.filtroTextoAtivo,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.listaTopoSemMargem}>
                <View>
                  <Text style={styles.listaTitulo}>Espécies em destaque</Text>
                  <Text style={styles.listaDescricao}>
                    Encontre sua próxima companheira verde.
                  </Text>
                </View>

                <View style={styles.contador}>
                  <Text style={styles.contadorTexto}>
                    {plantasFiltradas.length}
                  </Text>
                </View>
              </View>

              {plantasFiltradas.length === 0 ? (
                <View style={styles.vazioSemMargem}>
                  <Text style={styles.vazioTitulo}>
                    Nenhuma planta encontrada.
                  </Text>
                  <Text style={styles.vazioTexto}>
                    Tente pesquisar por outro nome ou categoria.
                  </Text>
                </View>
              ) : (
                <View style={styles.grade}>
                  {plantasFiltradas.map((planta) => (
                    <View key={planta.id} style={styles.cardPlanta}>
                      <Image
                        source={{ uri: planta.imagem }}
                        style={styles.imagemPlanta}
                        resizeMode="cover"
                      />

                      <View style={styles.cardConteudo}>
                        <Text style={styles.plantaCategoria}>
                          {planta.categoria.toUpperCase()}
                        </Text>

                        <Text style={styles.plantaNome}>{planta.nome}</Text>

                        <View style={styles.cuidadoPill}>
                          <Text style={styles.cuidado}>☀ {planta.luz}</Text>
                        </View>
                        <View style={styles.cuidadoPill}>
                          <Text style={styles.cuidado}>💧 {planta.agua}</Text>
                        </View>

                        <TouchableOpacity
                          style={styles.botaoExcluir}
                          onPress={() => excluirPlanta(planta.id)}
                        >
                          <Text style={styles.botaoExcluirTexto}>
                            Remover planta ×
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Formulário para cadastrar novas plantas */}
              <View style={styles.formularioPlantas}>
                <Text style={styles.formEtiqueta}>SUA COLEÇÃO VERDE</Text>
                <Text style={styles.formTitulo}>Adicione uma nova planta</Text>
                <Text style={styles.formDescricao}>
                  Cadastre novas espécies e organize seu próprio
                  catálogo de plantas.
                </Text>

                <Text style={styles.label}>Nome da planta *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Samambaia"
                  placeholderTextColor={C.cinza}
                  value={nomePlanta}
                  onChangeText={setNomePlanta}
                />

                <Text style={styles.label}>Categoria</Text>
                <View style={styles.opcoes}>
                  {categoriasPlantas.slice(1).map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.opcao,
                        categoriaPlanta === item && styles.opcaoAtiva,
                      ]}
                      onPress={() => setCategoriaPlanta(item)}
                    >
                      <Text
                        style={[
                          styles.opcaoTexto,
                          categoriaPlanta === item && styles.opcaoTextoAtivo,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Iluminação *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Luz indireta"
                  placeholderTextColor={C.cinza}
                  value={luz}
                  onChangeText={setLuz}
                />

                <Text style={styles.label}>Cuidados com a água *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex.: Regar duas vezes por semana"
                  placeholderTextColor={C.cinza}
                  value={agua}
                  onChangeText={setAgua}
                />

                <Text style={styles.label}>Link da imagem</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://..."
                  placeholderTextColor={C.cinza}
                  value={imagem}
                  onChangeText={setImagem}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Text style={styles.ajudaImagem}>
                  Se não informar uma imagem, será usada uma imagem padrão.
                </Text>

                {!!imagem.trim() && (
                  <Image
                    source={{ uri: imagem.trim() }}
                    style={styles.previaImagem}
                    resizeMode="cover"
                  />
                )}

                <TouchableOpacity
                  style={styles.botaoCriar}
                  onPress={adicionarPlanta}
                  activeOpacity={0.9}
                >
                  <Text style={styles.botaoCriarTexto}>
                    + Adicionar planta
                  </Text>
                </TouchableOpacity>
              </View>

              {renderRodape()}
            </View>
          </>
        )}

        {/* TELA DE PERFIL */}
        {tela === 'perfil' && (
          <>
            {renderCabecalho('SUA CONTA')}

            <View style={styles.perfilTopo}>
              <View style={styles.perfilAvatarAnel}>
                <View style={styles.perfilAvatar}>
                  <Text style={styles.perfilAvatarTexto}>{inicialUsuario}</Text>
                </View>
              </View>

              <Text style={styles.perfilNome}>
                {usuario.nome || 'Lotus'}
              </Text>

              {!!usuario.email && (
                <Text style={styles.perfilEmail}>{usuario.email}</Text>
              )}

              <View style={styles.perfilTag}>
                <Text style={styles.perfilTagTexto}>
                  PAISAGISMO & INTERIORES
                </Text>
              </View>
            </View>

            <View style={styles.perfilCard}>
              <Text style={styles.etiqueta}>SEU ESPAÇO DE CRIAÇÃO</Text>
              <Text style={styles.perfilTitulo}>Um pouco sobre o Lotus</Text>
              <Text style={styles.perfilTexto}>
                O Lotus reúne ferramentas e referências para ajudar
                no planejamento de ambientes e na valorização dos
                espaços por meio do paisagismo e do design de interiores.
              </Text>

              <View style={styles.perfilEstatistica}>
                <View>
                  <Text style={styles.perfilNumero}>{projetos.length}</Text>
                  <Text style={styles.perfilLegenda}>Projetos registrados</Text>
                </View>

                <View style={styles.resumoLinha} />

                <View>
                  <Text style={styles.perfilNumero}>{plantas.length}</Text>
                  <Text style={styles.perfilLegenda}>Espécies no catálogo</Text>
                </View>
              </View>
            </View>

            <View style={styles.perfilCard}>
              <Text style={styles.etiqueta}>NAVEGAÇÃO RÁPIDA</Text>

              {[
                ['inicio', 'Página inicial'],
                ['projetos', 'Meus projetos'],
                ['inspiracoes', 'Inspirações'],
                ['plantas', 'Catálogo de plantas'],
              ].map(([destino, texto], idx, arr) => (
                <TouchableOpacity
                  key={destino}
                  style={[
                    styles.perfilLink,
                    idx === arr.length - 1 && { borderBottomWidth: 0 },
                  ]}
                  onPress={() => navegar(destino)}
                >
                  <Text style={styles.perfilLinkTexto}>{texto}</Text>
                  <Text style={styles.seta}>↗</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ paddingHorizontal: 20 }}>
              <TouchableOpacity
                style={styles.botaoExcluirPerfil}
                onPress={sairDaConta}
                activeOpacity={0.85}
              >
                <Text style={styles.botaoExcluirPerfilTexto}>
                  Sair da conta
                </Text>
              </TouchableOpacity>
            </View>

            {renderRodape()}
          </>
        )}
      </ScrollView>

      {/* MENU INFERIOR */}
      <View style={styles.navWrapper}>
        <View style={styles.nav}>
          {paginas.map((pagina) => {
            const ativo = tela === pagina.id;
            return (
              <TouchableOpacity
                key={pagina.id}
                style={[styles.navItem, ativo && styles.navItemAtivo]}
                onPress={() => navegar(pagina.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.navIcone, ativo && styles.navAtivo]}>
                  {pagina.simbolo}
                </Text>

                <Text style={[styles.navTexto, ativo && styles.navAtivo]}>
                  {pagina.nome}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

// ------------------------------------------
// ESTILOS DO APLICATIVO
// ------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.fundo,
  },

  scrollCentralizado: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingBottom: 16,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: C.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },

  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 38 : 18,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerLegenda: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2.2,
    fontWeight: '700',
  },

  logo: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 38,
    fontWeight: 'bold',
    letterSpacing: -1,
  },

  ponto: {
    color: C.marrom,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.verde,
    alignItems: 'center',
    justifyContent: 'center',
    ...SOMBRA_SUAVE,
  },

  avatarTexto: {
    color: C.branco,
    fontFamily: FONTE_SERIFA,
    fontSize: 17,
    fontWeight: 'bold',
  },

  // Tela de Login / Cadastro
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },

  authHero: {
    backgroundColor: C.verde,
    padding: 28,
    borderRadius: 22,
    marginBottom: 16,
    overflow: 'hidden',
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
    ...SOMBRA_SUAVE,
  },

  authLogo: {
    color: C.branco,
    fontFamily: FONTE_SERIFA,
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: -1,
    marginBottom: 8,
  },

  authPonto: {
    color: C.areiaEscura,
  },

  authSubtitulo: {
    color: '#E4E9DF',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: 320,
  },

  authCard: {
    backgroundColor: C.branco,
    padding: 24,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.linha,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
    ...SOMBRA_SUAVE,
  },

  authAbas: {
    flexDirection: 'row',
    backgroundColor: C.fundoSecundario,
    borderRadius: 14,
    padding: 4,
    marginBottom: 8,
  },

  authAba: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: 'center',
  },

  authAbaAtiva: {
    backgroundColor: C.verde,
  },

  authAbaTexto: {
    color: C.textoSuave,
    fontSize: 13,
    fontWeight: '600',
  },

  authAbaTextoAtivo: {
    color: C.branco,
    fontWeight: 'bold',
  },

  authErroBox: {
    backgroundColor: C.erroFundo,
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },

  authErroTexto: {
    color: C.erroTexto,
    fontSize: 12,
    fontWeight: '600',
  },

  labelLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 7,
  },

  mostrarSenhaTexto: {
    color: C.marrom,
    fontSize: 12,
    fontWeight: '700',
  },

  authTrocaLink: {
    marginTop: 18,
    alignItems: 'center',
  },

  authTrocaTexto: {
    color: C.textoSuave,
    fontSize: 12,
  },

  authTrocaDestaque: {
    color: C.verde,
    fontWeight: 'bold',
  },

  // Hero e Resumo
  hero: {
    backgroundColor: C.verde,
    marginHorizontal: 20,
    padding: 28,
    minHeight: 315,
    borderRadius: 24,
    justifyContent: 'center',
    overflow: 'hidden',
    ...SOMBRA_SUAVE,
  },

  heroCirculoDecorativo: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -60,
    right: -40,
  },

  heroEtiqueta: {
    color: '#D5DFCE',
    fontSize: 9,
    letterSpacing: 2.2,
    fontWeight: '700',
    marginBottom: 16,
  },

  heroTitulo: {
    color: C.branco,
    fontFamily: FONTE_SERIFA,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    maxWidth: 340,
  },

  heroDescricao: {
    color: '#E4E9DF',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 14,
    maxWidth: 330,
  },

  heroBotao: {
    backgroundColor: C.areia,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    alignSelf: 'flex-start',
    marginTop: 24,
  },

  heroBotaoTexto: {
    color: C.verdeEscuro,
    fontSize: 13,
    fontWeight: 'bold',
  },

  heroDecoracao: {
    position: 'absolute',
    color: '#FFFFFF',
    opacity: 0.07,
    fontFamily: FONTE_SERIFA,
    fontSize: 82,
    right: 12,
    bottom: 2,
    fontWeight: 'bold',
  },

  resumo: {
    marginHorizontal: 20,
    marginTop: 18,
    paddingVertical: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.linha,
    backgroundColor: C.branco,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    ...SOMBRA_SUAVE,
  },

  resumoItem: {
    alignItems: 'center',
    flex: 1,
  },

  resumoBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },

  resumoBadgeTexto: {
    color: C.verde,
    fontSize: 14,
  },

  resumoNumero: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 26,
    fontWeight: 'bold',
  },

  resumoLegenda: {
    color: C.textoSuave,
    fontSize: 11,
    marginTop: 3,
  },

  resumoLinha: {
    width: 1,
    height: 46,
    backgroundColor: C.linha,
  },

  secao: {
    marginTop: 30,
    paddingHorizontal: 20,
  },

  etiqueta: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2.2,
    fontWeight: '700',
  },

  tituloSecaoTexto: {
    color: C.texto,
    fontFamily: FONTE_SERIFA,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 6,
    marginBottom: 16,
  },

  tituloSecao: {
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 22,
  },

  tituloGrande: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 6,
  },

  descricaoTopo: {
    color: C.textoSuave,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  menuCard: {
    backgroundColor: C.branco,
    padding: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  menuNumeroBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuNumero: {
    color: C.verde,
    fontSize: 13,
    fontWeight: 'bold',
  },

  menuInfo: {
    flex: 1,
    marginLeft: 14,
  },

  menuTitulo: {
    color: C.verde,
    fontSize: 16,
    fontWeight: 'bold',
  },

  menuDescricao: {
    color: C.textoSuave,
    fontSize: 12,
    marginTop: 3,
  },

  setaCirculo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },

  seta: {
    color: C.marrom,
    fontSize: 17,
    fontWeight: 'bold',
  },

  dica: {
    marginHorizontal: 20,
    marginTop: 22,
    padding: 24,
    borderRadius: 22,
    backgroundColor: C.areia,
    borderWidth: 1,
    borderColor: C.areiaEscura,
  },

  dicaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  dicaIcone: {
    color: C.marrom,
    fontSize: 14,
  },

  dicaTitulo: {
    color: C.verdeEscuro,
    fontFamily: FONTE_SERIFA,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 28,
    marginTop: 10,
  },

  dicaTexto: {
    color: C.texto,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },

  // Formulários
  formulario: {
    backgroundColor: C.branco,
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  formEtiqueta: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2.2,
    fontWeight: '700',
  },

  formTitulo: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 6,
    marginBottom: 6,
  },

  formDescricao: {
    color: C.textoSuave,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  label: {
    color: C.texto,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 15,
    marginBottom: 7,
  },

  input: {
    backgroundColor: C.fundo,
    borderWidth: 1,
    borderColor: C.linha,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: C.texto,
    fontSize: 13,
  },

  inputGrande: {
    minHeight: 96,
  },

  botaoPrincipal: {
    backgroundColor: C.verde,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 22,
    ...SOMBRA_SUAVE,
  },

  botaoPrincipalTexto: {
    color: C.branco,
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  listaTopo: {
    marginHorizontal: 22,
    marginTop: 28,
    marginBottom: 14,
  },

  listaTopoSemMargem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  listaTitulo: {
    color: C.texto,
    fontFamily: FONTE_SERIFA,
    fontSize: 20,
    fontWeight: 'bold',
  },

  listaDescricao: {
    color: C.textoSuave,
    fontSize: 12,
    marginTop: 3,
  },

  vazio: {
    backgroundColor: C.areia,
    marginHorizontal: 20,
    padding: 28,
    borderRadius: 20,
    alignItems: 'center',
  },

  vazioSemMargem: {
    backgroundColor: C.areia,
    padding: 26,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
  },

  vazioEmoji: {
    fontSize: 24,
    color: C.marrom,
    marginBottom: 8,
  },

  vazioTitulo: {
    color: C.verde,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  vazioTexto: {
    color: C.textoSuave,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
  },

  // Projetos
  projetoCard: {
    backgroundColor: C.branco,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  projetoNumero: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },

  projetoNumeroTexto: {
    color: C.verde,
    fontSize: 20,
  },

  projetoInfo: {
    flex: 1,
    marginLeft: 14,
  },

  projetoCabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },

  projetoNome: {
    color: C.verde,
    fontSize: 16,
    fontWeight: 'bold',
  },

  ambienteBadge: {
    backgroundColor: C.areia,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },

  projetoAmbiente: {
    color: C.marrom,
    fontSize: 11,
    fontWeight: '700',
  },

  projetoDescricao: {
    color: C.textoSuave,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },

  verDetalhes: {
    color: C.marrom,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },

  acoesLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },

  editarBotao: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: C.verdeClaro,
  },

  editarTexto: {
    color: C.verde,
    fontSize: 11,
    fontWeight: 'bold',
  },

  excluirBotao: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: C.erroFundo,
  },

  excluirTexto: {
    color: C.erroTexto,
    fontSize: 11,
    fontWeight: 'bold',
  },

  cancelarEdicao: {
    alignItems: 'center',
    padding: 12,
    marginTop: 8,
  },

  cancelarEdicaoTexto: {
    color: C.marrom,
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Inspirações
  buscaContainer: {
    marginHorizontal: 20,
  },

  buscaInput: {
    backgroundColor: C.branco,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.linha,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: C.texto,
    fontSize: 13,
    ...SOMBRA_SUAVE,
  },

  categorias: {
    marginTop: 16,
    marginBottom: 22,
  },

  categoriasConteudo: {
    paddingHorizontal: 20,
    gap: 8,
  },

  categoriaBotao: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: C.areia,
  },

  categoriaAtiva: {
    backgroundColor: C.verde,
  },

  categoriaTexto: {
    color: C.texto,
    fontSize: 12,
    fontWeight: '600',
  },

  categoriaTextoAtivo: {
    color: C.branco,
  },

  inspiracaoCard: {
    backgroundColor: C.branco,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  inspiracaoImagem: {
    width: '100%',
    height: 165,
    backgroundColor: C.areia,
  },

  inspiracaoCorpo: {
    padding: 18,
  },

  inspiracaoFaixa: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  inspiracaoBadge: {
    backgroundColor: C.verdeClaro,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },

  inspiracaoNumero: {
    color: C.cinza,
    fontSize: 11,
    fontWeight: '600',
  },

  inspiracaoCategoria: {
    color: C.verde,
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: '700',
  },

  inspiracaoTitulo: {
    color: C.verdeEscuro,
    fontFamily: FONTE_SERIFA,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
  },

  inspiracaoDescricao: {
    color: C.textoSuave,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 20,
  },

  // Plantas
  plantasConteudo: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  voltar: {
    marginBottom: 16,
    alignSelf: 'flex-start',
    backgroundColor: C.verdeClaro,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  voltarTexto: {
    color: C.verde,
    fontSize: 12,
    fontWeight: 'bold',
  },

  plantasTitulo: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 6,
  },

  plantasHero: {
    backgroundColor: C.verde,
    padding: 24,
    borderRadius: 22,
    minHeight: 185,
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: 18,
    marginBottom: 28,
    ...SOMBRA_SUAVE,
  },

  plantasHeroEmoji: {
    fontSize: 28,
    marginBottom: 10,
  },

  plantasHeroTitulo: {
    color: C.branco,
    fontFamily: FONTE_SERIFA,
    fontSize: 23,
    fontWeight: 'bold',
    maxWidth: 280,
  },

  plantasHeroDescricao: {
    color: '#E4E9DF',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    maxWidth: 290,
  },

  plantasSecaoTitulo: {
    color: C.texto,
    fontFamily: FONTE_SERIFA,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  filtro: {
    backgroundColor: C.verdeClaro,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    marginRight: 8,
  },

  filtroAtivo: {
    backgroundColor: C.verde,
  },

  filtroTexto: {
    color: C.verde,
    fontSize: 12,
    fontWeight: '600',
  },

  filtroTextoAtivo: {
    color: C.branco,
  },

  contador: {
    backgroundColor: C.verde,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  contadorTexto: {
    color: C.branco,
    fontWeight: 'bold',
    fontSize: 13,
  },

  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardPlanta: {
    width: '48%',
    backgroundColor: C.branco,
    borderRadius: 18,
    marginBottom: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  imagemPlanta: {
    width: '100%',
    height: 135,
    backgroundColor: C.verdeClaro,
  },

  cardConteudo: {
    padding: 13,
  },

  plantaCategoria: {
    color: C.marrom,
    fontSize: 8,
    letterSpacing: 1.2,
    fontWeight: '700',
  },

  plantaNome: {
    color: C.verdeEscuro,
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 8,
  },

  cuidadoPill: {
    backgroundColor: C.fundo,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 4,
  },

  cuidado: {
    color: C.textoSuave,
    fontSize: 10,
  },

  botaoExcluir: {
    borderTopWidth: 1,
    borderTopColor: C.linha,
    marginTop: 12,
    paddingTop: 9,
  },

  botaoExcluirTexto: {
    color: C.erroTexto,
    fontSize: 10,
    fontWeight: '700',
  },

  formularioPlantas: {
    backgroundColor: C.verdeClaro,
    padding: 22,
    borderRadius: 22,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#D6DFCC',
  },

  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  opcao: {
    backgroundColor: C.branco,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },

  opcaoAtiva: {
    backgroundColor: C.verde,
  },

  opcaoTexto: {
    color: C.verde,
    fontSize: 11,
    fontWeight: '600',
  },

  opcaoTextoAtivo: {
    color: C.branco,
    fontWeight: 'bold',
  },

  botaoCriar: {
    backgroundColor: C.verde,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 22,
    ...SOMBRA_SUAVE,
  },

  botaoCriarTexto: {
    color: C.branco,
    fontSize: 13,
    fontWeight: 'bold',
  },

  ajudaImagem: {
    color: C.textoSuave,
    fontSize: 11,
    marginTop: 7,
    lineHeight: 16,
  },

  previaImagem: {
    width: '100%',
    height: 160,
    borderRadius: 14,
    marginTop: 12,
    backgroundColor: C.branco,
  },

  // Perfil
  perfilTopo: {
    alignItems: 'center',
    paddingVertical: 24,
  },

  perfilAvatarAnel: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: C.salvia,
    alignItems: 'center',
    justifyContent: 'center',
  },

  perfilAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },

  perfilAvatarTexto: {
    color: C.branco,
    fontFamily: FONTE_SERIFA,
    fontSize: 34,
    fontWeight: 'bold',
  },

  perfilNome: {
    color: C.verdeEscuro,
    fontFamily: FONTE_SERIFA,
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },

  perfilEmail: {
    color: C.marrom,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },

  perfilTag: {
    backgroundColor: C.verdeClaro,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
  },

  perfilTagTexto: {
    color: C.verde,
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '700',
  },

  perfilCard: {
    backgroundColor: C.branco,
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.linha,
    ...SOMBRA_SUAVE,
  },

  perfilTitulo: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  },

  perfilTexto: {
    color: C.textoSuave,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
  },

  perfilEstatistica: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.linha,
    marginTop: 18,
    paddingTop: 16,
  },

  perfilNumero: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  perfilLegenda: {
    color: C.textoSuave,
    fontSize: 11,
    marginTop: 3,
  },

  perfilLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.linha,
  },

  perfilLinkTexto: {
    color: C.texto,
    fontSize: 14,
    fontWeight: '500',
  },

  botaoExcluirPerfil: {
    backgroundColor: C.erroFundo,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },

  botaoExcluirPerfilTexto: {
    color: C.erroTexto,
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Rodapé e Menu Inferior
  rodape: {
    alignItems: 'center',
    paddingTop: 34,
    paddingBottom: 32,
  },

  rodapeLinha: {
    width: 40,
    height: 2,
    backgroundColor: C.areiaEscura,
    borderRadius: 2,
    marginBottom: 18,
  },

  rodapeLogo: {
    color: C.verde,
    fontFamily: FONTE_SERIFA,
    fontSize: 28,
    fontWeight: 'bold',
  },

  rodapeTexto: {
    color: C.textoSuave,
    fontSize: 12,
    marginTop: 4,
  },

  rodapeFinal: {
    color: C.marrom,
    fontSize: 8,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: 10,
  },

  espacoFinal: {
    height: 30,
  },

  navWrapper: {
    backgroundColor: C.branco,
    borderTopWidth: 1,
    borderTopColor: C.linha,
    alignItems: 'center',
  },

  nav: {
    width: '100%',
    maxWidth: 680,
    minHeight: 68,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 6,
    borderRadius: 14,
  },

  navItemAtivo: {
    backgroundColor: C.verdeClaro,
  },

  navIcone: {
    color: C.cinza,
    fontSize: 19,
  },

  navTexto: {
    color: C.cinza,
    fontSize: 10,
    marginTop: 3,
  },

  navAtivo: {
    color: C.verde,
    fontWeight: 'bold',
  },
});