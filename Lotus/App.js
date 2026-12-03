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
// CORES DO APLICATIVO
// ------------------------------------------

const C = {
  fundo: '#F5F3EC',
  branco: '#FFFFFF',
  verde: '#405B46',
  verdeEscuro: '#304735',
  salvia: '#84977D',
  verdeClaro: '#E5EBDD',
  areia: '#EDE5D8',
  marrom: '#98765A',
  texto: '#33382F',
  cinza: '#85877E',
  linha: '#E6E4DA',
  erroFundo: '#F5E9E5',
  erroTexto: '#A45C4E',
};

// ------------------------------------------
// CONTEÚDOS INICIAIS
// ------------------------------------------

const inspiracoes = [
  {
    titulo: 'Natural e acolhedor',
    categoria: 'Interiores',
    descricao: 'Madeira, fibras naturais e tons terrosos.',
    simbolo: '01',
  },
  {
    titulo: 'Jardins pequenos',
    categoria: 'Paisagismo',
    descricao: 'Ideias para aproveitar cada cantinho.',
    simbolo: '02',
  },
  {
    titulo: 'Minimalismo orgânico',
    categoria: 'Interiores',
    descricao: 'Formas simples e materiais naturais.',
    simbolo: '03',
  },
  {
    titulo: 'Verde dentro de casa',
    categoria: 'Plantas',
    descricao: 'Como trazer a natureza para perto.',
    simbolo: '04',
  },
];

const plantasIniciais = [
  {
    id: '1',
    nome: 'Costela-de-adão',
    categoria: 'Internas',
    luz: 'Luz indireta',
    agua: '1 a 2 vezes por semana',
    imagem: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600',
  },
  {
    id: '2',
    nome: 'Jiboia',
    categoria: 'Fáceis de cuidar',
    luz: 'Meia-sombra',
    agua: 'Quando o solo estiver seco',
    imagem: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b47?w=600',
  },
  {
    id: '3',
    nome: 'Espada-de-são-jorge',
    categoria: 'Fáceis de cuidar',
    luz: 'Sol ou meia-sombra',
    agua: 'Pouca água',
    imagem: 'https://images.unsplash.com/photo-1593482892290-f54927ae2b3d?w=600',
  },
  {
    id: '4',
    nome: 'Lírio-da-paz',
    categoria: 'Internas',
    luz: 'Luz indireta',
    agua: 'Manter o solo úmido',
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
              <Text style={styles.heroEtiqueta}>
                PAISAGISMO & DESIGN DE INTERIORES
              </Text>
              <Text style={styles.authLogo}>
                lotus<Text style={styles.authPonto}>.</Text>
              </Text>
              <Text style={styles.authSubtitulo}>
                {ehCadastro
                  ? 'Crie sua conta para salvar projetos, ideias e suas plantas favoritas.'
                  : 'Acesse sua conta para continuar planejando seus ambientes.'}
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
                  <Text style={styles.authErroTexto}>{erroAuth}</Text>
                </View>
              )}

              {ehCadastro && (
                <>
                  <Text style={styles.label}>Nome completo *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Seu nome"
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

              <Text style={styles.label}>Senha *</Text>
              <TextInput
                style={styles.input}
                placeholder={
                  ehCadastro ? 'Mínimo de 8 caracteres' : 'Digite sua senha'
                }
                placeholderTextColor={C.cinza}
                value={senhaAuth}
                onChangeText={setSenhaAuth}
                secureTextEntry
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
                    secureTextEntry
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
              >
                {carregandoAuth ? (
                  <ActivityIndicator color={C.branco} />
                ) : (
                  <Text style={styles.botaoPrincipalTexto}>
                    {ehCadastro ? 'Cadastrar e entrar →' : 'Entrar no Lotus →'}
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
      >
        {/* TELA INICIAL */}
        {tela === 'inicio' && (
          <>
            {renderCabecalho()}

            <View style={styles.hero}>
              <Text style={styles.heroEtiqueta}>
                OLÁ, {usuario.nome?.split(' ')[0]?.toUpperCase() || 'ESPAÇOS COM IDENTIDADE'}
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
              >
                <Text style={styles.heroBotaoTexto}>Meus projetos →</Text>
              </TouchableOpacity>

              <Text style={styles.heroDecoracao}>lotus.</Text>
            </View>

            <View style={styles.resumo}>
              <View style={styles.resumoItem}>
                <Text style={styles.resumoNumero}>
                  {String(projetos.length).padStart(2, '0')}
                </Text>
                <Text style={styles.resumoLegenda}>Projetos salvos</Text>
              </View>

              <View style={styles.resumoLinha} />

              <View style={styles.resumoItem}>
                <Text style={styles.resumoNumero}>
                  {String(plantas.length).padStart(2, '0')}
                </Text>
                <Text style={styles.resumoLegenda}>Espécies no catálogo</Text>
              </View>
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

                  <Text style={styles.seta}>↗</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.dica}>
              <Text style={styles.etiqueta}>NOTA DE PAISAGISMO</Text>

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
                    <Text style={styles.projetoNome}>{item.nome}</Text>
                    <Text style={styles.projetoAmbiente}>{item.ambiente}</Text>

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
                    <View style={styles.inspiracaoFaixa}>
                      <Text style={styles.inspiracaoNumero}>
                        {item.simbolo}
                      </Text>
                      <Text style={styles.inspiracaoCategoria}>
                        {item.categoria.toUpperCase()}
                      </Text>
                    </View>

                    <Text style={styles.inspiracaoTitulo}>{item.titulo}</Text>
                    <Text style={styles.inspiracaoDescricao}>
                      {item.descricao}
                    </Text>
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

                        <Text style={styles.cuidado}>☀ {planta.luz}</Text>
                        <Text style={styles.cuidado}>💧 {planta.agua}</Text>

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
              <View style={styles.perfilAvatar}>
                <Text style={styles.perfilAvatarTexto}>{inicialUsuario}</Text>
              </View>

              <Text style={styles.perfilNome}>
                {usuario.nome || 'Lotus'}
              </Text>

              {!!usuario.email && (
                <Text style={styles.perfilEmail}>{usuario.email}</Text>
              )}

              <Text style={styles.perfilDescricao}>
                Paisagismo e design de interiores
              </Text>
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
              <Text style={styles.etiqueta}>NAVEGAÇÃO</Text>

              {[
                ['inicio', 'Página inicial'],
                ['projetos', 'Meus projetos'],
                ['inspiracoes', 'Inspirações'],
                ['plantas', 'Catálogo de plantas'],
              ].map(([destino, texto]) => (
                <TouchableOpacity
                  key={destino}
                  style={styles.perfilLink}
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
      <View style={styles.nav}>
        {paginas.map((pagina) => (
          <TouchableOpacity
            key={pagina.id}
            style={styles.navItem}
            onPress={() => navegar(pagina.id)}
          >
            <Text
              style={[
                styles.navIcone,
                tela === pagina.id && styles.navAtivo,
              ]}
            >
              {pagina.simbolo}
            </Text>

            <Text
              style={[
                styles.navTexto,
                tela === pagina.id && styles.navAtivo,
              ]}
            >
              {pagina.nome}
            </Text>
          </TouchableOpacity>
        ))}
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

  loadingContainer: {
    flex: 1,
    backgroundColor: C.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },

  header: {
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'android' ? 36 : 17,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerLegenda: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2,
  },

  logo: {
    color: C.verde,
    fontSize: 38,
    fontWeight: 'bold',
    letterSpacing: -1.8,
  },

  ponto: {
    color: C.marrom,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: C.verdeClaro,
    borderWidth: 1,
    borderColor: C.salvia,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarTexto: {
    color: C.verde,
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
    padding: 26,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },

  authLogo: {
    color: C.branco,
    fontSize: 40,
    fontWeight: 'bold',
    letterSpacing: -1.8,
    marginBottom: 8,
  },

  authPonto: {
    color: C.areia,
  },

  authSubtitulo: {
    color: '#E4E9DF',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: 300,
  },

  authCard: {
    backgroundColor: C.branco,
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.linha,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },

  authAbas: {
    flexDirection: 'row',
    backgroundColor: C.fundo,
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
  },

  authAba: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  authAbaAtiva: {
    backgroundColor: C.verde,
  },

  authAbaTexto: {
    color: C.cinza,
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
    borderRadius: 10,
    marginTop: 8,
  },

  authErroTexto: {
    color: C.erroTexto,
    fontSize: 12,
    fontWeight: '600',
  },

  authTrocaLink: {
    marginTop: 16,
    alignItems: 'center',
  },

  authTrocaTexto: {
    color: C.cinza,
    fontSize: 12,
  },

  authTrocaDestaque: {
    color: C.verde,
    fontWeight: 'bold',
  },

  // Hero e Resumo
  hero: {
    backgroundColor: C.verde,
    marginHorizontal: 19,
    padding: 27,
    minHeight: 320,
    borderRadius: 16,
    justifyContent: 'center',
    overflow: 'hidden',
  },

  heroEtiqueta: {
    color: '#D5DFCE',
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 18,
  },

  heroTitulo: {
    color: C.branco,
    fontSize: 33,
    lineHeight: 41,
    fontWeight: '600',
    maxWidth: 310,
  },

  heroDescricao: {
    color: '#E4E9DF',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 15,
    maxWidth: 310,
  },

  heroBotao: {
    backgroundColor: C.fundo,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 22,
  },

  heroBotaoTexto: {
    color: C.verde,
    fontSize: 12,
    fontWeight: 'bold',
  },

  heroDecoracao: {
    position: 'absolute',
    color: '#FFFFFF',
    opacity: 0.08,
    fontSize: 75,
    right: 10,
    bottom: 6,
    fontWeight: 'bold',
  },

  resumo: {
    marginHorizontal: 19,
    marginTop: 18,
    paddingVertical: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.linha,
    backgroundColor: C.branco,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  resumoItem: {
    alignItems: 'center',
    flex: 1,
  },

  resumoNumero: {
    color: C.verde,
    fontSize: 25,
    fontWeight: 'bold',
  },

  resumoLegenda: {
    color: C.cinza,
    fontSize: 11,
    marginTop: 4,
  },

  resumoLinha: {
    width: 1,
    height: 36,
    backgroundColor: C.linha,
  },

  secao: {
    marginTop: 30,
    paddingHorizontal: 20,
  },

  etiqueta: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '600',
  },

  tituloSecaoTexto: {
    color: C.texto,
    fontSize: 23,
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
    fontSize: 33,
    fontWeight: 'bold',
    marginTop: 7,
  },

  descricaoTopo: {
    color: C.cinza,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  menuCard: {
    backgroundColor: C.branco,
    padding: 18,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.linha,
  },

  menuNumeroBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuNumero: {
    color: C.verde,
    fontSize: 12,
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
    color: C.cinza,
    fontSize: 12,
    marginTop: 3,
  },

  seta: {
    color: C.marrom,
    fontSize: 20,
  },

  dica: {
    marginHorizontal: 20,
    marginTop: 24,
    padding: 22,
    borderRadius: 16,
    backgroundColor: C.areia,
  },

  dicaTitulo: {
    color: C.verde,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 28,
    marginTop: 10,
  },

  dicaTexto: {
    color: C.texto,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
  },

  // Formulários
  formulario: {
    backgroundColor: C.branco,
    marginHorizontal: 19,
    padding: 21,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.linha,
  },

  formEtiqueta: {
    color: C.marrom,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '600',
  },

  formTitulo: {
    color: C.verde,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 6,
    marginBottom: 6,
  },

  formDescricao: {
    color: C.cinza,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  label: {
    color: C.texto,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 7,
  },

  input: {
    backgroundColor: C.fundo,
    borderWidth: 1,
    borderColor: C.linha,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: C.texto,
    fontSize: 13,
  },

  inputGrande: {
    minHeight: 96,
  },

  botaoPrincipal: {
    backgroundColor: C.verde,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },

  botaoPrincipalTexto: {
    color: C.branco,
    fontSize: 13,
    fontWeight: 'bold',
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
    fontSize: 19,
    fontWeight: 'bold',
  },

  listaDescricao: {
    color: C.cinza,
    fontSize: 11,
    marginTop: 4,
  },

  vazio: {
    backgroundColor: C.areia,
    marginHorizontal: 20,
    padding: 26,
    borderRadius: 14,
    alignItems: 'center',
  },

  vazioSemMargem: {
    backgroundColor: C.areia,
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
  },

  vazioTitulo: {
    color: C.verde,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  vazioTexto: {
    color: C.cinza,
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
    padding: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: C.linha,
  },

  projetoNumero: {
    width: 42,
    height: 42,
    borderRadius: 12,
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
    marginLeft: 13,
  },

  projetoNome: {
    color: C.verde,
    fontSize: 15,
    fontWeight: 'bold',
  },

  projetoAmbiente: {
    color: C.marrom,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },

  projetoDescricao: {
    color: C.cinza,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },

  verDetalhes: {
    color: C.marrom,
    fontSize: 11,
    marginTop: 9,
  },

  acoesLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  editarBotao: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: C.verdeClaro,
  },

  editarTexto: {
    color: C.verde,
    fontSize: 11,
    fontWeight: 'bold',
  },

  excluirBotao: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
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
    marginHorizontal: 22,
  },

  buscaInput: {
    backgroundColor: C.branco,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: C.linha,
    padding: 14,
    color: C.texto,
    fontSize: 13,
  },

  categorias: {
    marginTop: 16,
    marginBottom: 22,
  },

  categoriasConteudo: {
    paddingHorizontal: 22,
    gap: 8,
  },

  categoriaBotao: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: C.areia,
  },

  categoriaAtiva: {
    backgroundColor: C.verde,
  },

  categoriaTexto: {
    color: C.texto,
    fontSize: 11,
    fontWeight: '600',
  },

  categoriaTextoAtivo: {
    color: C.branco,
  },

  inspiracaoCard: {
    backgroundColor: C.branco,
    padding: 20,
    borderRadius: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: C.linha,
  },

  inspiracaoFaixa: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  inspiracaoNumero: {
    color: C.marrom,
    fontSize: 13,
    fontWeight: 'bold',
  },

  inspiracaoCategoria: {
    color: C.salvia,
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: '600',
  },

  inspiracaoTitulo: {
    color: C.verde,
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 14,
  },

  inspiracaoDescricao: {
    color: C.cinza,
    fontSize: 12,
    marginTop: 6,
    lineHeight: 19,
  },

  // Plantas
  plantasConteudo: {
    paddingHorizontal: 22,
    paddingBottom: 25,
  },

  voltar: {
    marginBottom: 18,
  },

  voltarTexto: {
    color: C.verde,
    fontSize: 13,
    fontWeight: 'bold',
  },

  plantasTitulo: {
    color: C.verde,
    fontSize: 31,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 6,
  },

  plantasHero: {
    backgroundColor: C.verde,
    padding: 23,
    borderRadius: 18,
    minHeight: 185,
    justifyContent: 'center',
    marginTop: 18,
    marginBottom: 28,
  },

  plantasHeroEmoji: {
    fontSize: 28,
    marginBottom: 10,
  },

  plantasHeroTitulo: {
    color: C.branco,
    fontSize: 22,
    fontWeight: 'bold',
    maxWidth: 260,
  },

  plantasHeroDescricao: {
    color: '#E4E9DF',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    maxWidth: 280,
  },

  plantasSecaoTitulo: {
    color: C.texto,
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  filtro: {
    backgroundColor: C.verdeClaro,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 8,
  },

  filtroAtivo: {
    backgroundColor: C.verde,
  },

  filtroTexto: {
    color: C.verde,
    fontSize: 11,
    fontWeight: '600',
  },

  filtroTextoAtivo: {
    color: C.branco,
  },

  contador: {
    backgroundColor: C.verdeClaro,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  contadorTexto: {
    color: C.verde,
    fontWeight: 'bold',
  },

  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardPlanta: {
    width: '48%',
    backgroundColor: C.branco,
    borderRadius: 15,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.linha,
  },

  imagemPlanta: {
    width: '100%',
    height: 125,
    backgroundColor: C.verdeClaro,
  },

  cardConteudo: {
    padding: 11,
  },

  plantaCategoria: {
    color: C.marrom,
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: '600',
  },

  plantaNome: {
    color: C.verde,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 7,
  },

  cuidado: {
    color: C.cinza,
    fontSize: 10,
    marginTop: 4,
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
    fontWeight: '600',
  },

  formularioPlantas: {
    backgroundColor: C.verdeClaro,
    padding: 19,
    borderRadius: 18,
    marginTop: 22,
  },

  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  opcao: {
    backgroundColor: C.branco,
    borderRadius: 18,
    paddingVertical: 9,
    paddingHorizontal: 11,
  },

  opcaoAtiva: {
    backgroundColor: C.verde,
  },

  opcaoTexto: {
    color: C.verde,
    fontSize: 10,
  },

  opcaoTextoAtivo: {
    color: C.branco,
    fontWeight: 'bold',
  },

  botaoCriar: {
    backgroundColor: C.verde,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },

  botaoCriarTexto: {
    color: C.branco,
    fontSize: 13,
    fontWeight: 'bold',
  },

  ajudaImagem: {
    color: C.cinza,
    fontSize: 10,
    marginTop: 7,
    lineHeight: 16,
  },

  previaImagem: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    marginTop: 12,
    backgroundColor: C.branco,
  },

  // Perfil
  perfilTopo: {
    alignItems: 'center',
    paddingVertical: 26,
  },

  perfilAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: C.verde,
    alignItems: 'center',
    justifyContent: 'center',
  },

  perfilAvatarTexto: {
    color: C.branco,
    fontSize: 34,
    fontWeight: 'bold',
  },

  perfilNome: {
    color: C.verde,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },

  perfilEmail: {
    color: C.marrom,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },

  perfilDescricao: {
    color: C.cinza,
    fontSize: 12,
    marginTop: 4,
  },

  perfilCard: {
    backgroundColor: C.branco,
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.linha,
  },

  perfilTitulo: {
    color: C.verde,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },

  perfilTexto: {
    color: C.cinza,
    fontSize: 12,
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
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  perfilLegenda: {
    color: C.cinza,
    fontSize: 11,
    marginTop: 3,
  },

  perfilLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.linha,
  },

  perfilLinkTexto: {
    color: C.texto,
    fontSize: 13,
    fontWeight: '500',
  },

  botaoExcluirPerfil: {
    backgroundColor: C.erroFundo,
    padding: 15,
    borderRadius: 12,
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

  rodapeLogo: {
    color: C.verde,
    fontSize: 29,
    fontWeight: 'bold',
  },

  rodapeTexto: {
    color: C.cinza,
    fontSize: 11,
    marginTop: 5,
  },

  rodapeFinal: {
    color: C.marrom,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 12,
  },

  espacoFinal: {
    height: 30,
  },

  nav: {
    minHeight: 67,
    backgroundColor: C.branco,
    borderTopWidth: 1,
    borderTopColor: C.linha,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 3,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 8,
  },

  navIcone: {
    color: C.cinza,
    fontSize: 20,
  },

  navTexto: {
    color: C.cinza,
    fontSize: 9,
    marginTop: 4,
  },

  navAtivo: {
    color: C.verde,
    fontWeight: 'bold',
  },
});