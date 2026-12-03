import { useEffect, useState } from 'react';

import { StatusBar } from 'expo-status-bar';

import AsyncStorage from '@react-native-async-storage/async-storage';

 

import {

  Alert,

  Platform,

  Image,

  ScrollView,

  StyleSheet,

  Text,

  TextInput,

  TouchableOpacity,

  View,

  SafeAreaView,

} from 'react-native';

 

import {

  salvarProjetos,

  carregarProjetos,

} from './storage';

 

// ------------------------------------------

// CORES DO APLICATIVO

// ------------------------------------------

 

const API_URL = Platform.OS === 'web'

  ? 'http://localhost:3000'

  : 'http://10.90.154.62:3000';

 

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

 

  const [projetos, setProjetos] = useState([]);

  const [nome, setNome] = useState('');

  const [ambiente, setAmbiente] = useState('');

  const [descricao, setDescricao] = useState('');

 

  const [busca, setBusca] = useState('');

  const [categoria, setCategoria] = useState('Todos');

 

  const [plantaSelecionada, setPlantaSelecionada] = useState(null);

  const [projetoSelecionado, setProjetoSelecionado] = useState(null);

  const [editandoId, setEditandoId] = useState(null);

 

  // Conta e autenticação

  const [usuario, setUsuario] = useState(null);

  const [carregandoSessao, setCarregandoSessao] = useState(true);

  const [carregandoAuth, setCarregandoAuth] = useState(false);

  const [modoAuth, setModoAuth] = useState('login');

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

 

  // Envia login ou cadastro ao backend.

  async function autenticar(endpoint, dados) {

    setCarregandoAuth(true);

    setErroAuth('');

 

    try {

      const resposta = await fetch(`${API_URL}${endpoint}`, {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify(dados),

      });

 

      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {

        throw new Error(resultado.mensagem || 'Não foi possível acessar sua conta.');

      }

      if (!resultado.usuario?.id) {

        throw new Error('O servidor não retornou os dados da conta.');

      }

 

      const sessao = {

        token: resultado.token,

        usuario: resultado.usuario,

      };

 

      await AsyncStorage.setItem('@lotus:sessao', JSON.stringify(sessao));

      setUsuario(resultado.usuario);

 

      const projetosSalvos = await carregarProjetos(resultado.usuario.id);

      setProjetos(Array.isArray(projetosSalvos) ? projetosSalvos : []);

      setTela('inicio');

      setNomeCadastro('');

      setEmailAuth('');

      setSenhaAuth('');

      setConfirmarSenha('');

      setErroAuth('');

    } catch (erro) {

      setErroAuth(erro.message || 'Não foi possível conectar ao servidor.');

    } finally {

      setCarregandoAuth(false);

    }

  }

 

  async function fazerLogin() {

    if (!emailAuth.trim() || !senhaAuth) {

      setErroAuth('Informe seu e-mail e sua senha.');

      return;

    }

    await autenticar('/api/login', {

      email: emailAuth.trim().toLowerCase(),

      senha: senhaAuth,

    });

  }

 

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

    await autenticar('/api/usuarios/cadastro', {

      nome: nomeCadastro.trim(),

      email: emailAuth.trim().toLowerCase(),

      senha: senhaAuth,

      confirmarSenha,

    });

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

 

    // Confirmação quando o Lotus está aberto no navegador.

    if (Platform.OS === 'web') {

      const confirmar = window.confirm(

        'Deseja realmente excluir este planejamento?'

      );

 

      if (confirmar) {

        remover();

      }

 

      return;

    }

 

    // Confirmação quando o Lotus está aberto no celular.

    Alert.alert(

      'Excluir projeto',

      'Deseja realmente excluir este planejamento?',

      [

        {

          text: 'Cancelar',

          style: 'cancel',

        },

        {

          text: 'Excluir',

          style: 'destructive',

          onPress: remover,

        },

      ]

    );

  }

 

 

  // Navegação entre as telas.

  function navegar(destino) {

    setTela(destino);

    setPlantaSelecionada(null);

    setProjetoSelecionado(null);

  }

 

  // Cabeçalho reutilizado nas telas.

  function Cabecalho({ legenda = 'PAISAGISMO & DESIGN DE INTERIORES' }) {

    return (

      <View style={styles.header}>

        <View>

          <Text style={styles.headerLegenda}>{legenda}</Text>

          <Text style={styles.logo}>

            lotus<Text style={styles.ponto}>.</Text>

          </Text>

        </View>

 

        <TouchableOpacity

          style={styles.avatar}

          onPress={() => navegar('perfil')}

        >

          <Text style={styles.avatarTexto}>L</Text>

        </TouchableOpacity>

      </View>

    );

  }

 

  // Título reutilizado nas telas.

  function TituloSecao({ etiqueta, titulo, descricao }) {

    return (

      <View style={styles.tituloSecao}>

        {etiqueta ? (

          <Text style={styles.etiqueta}>{etiqueta}</Text>

        ) : null}

 

        <Text style={styles.tituloGrande}>{titulo}</Text>

 

        {descricao ? (

          <Text style={styles.descricaoTopo}>{descricao}</Text>

        ) : null}

      </View>

    );

  }

 

  // ------------------------------------------

  // TELA INICIAL

  // ------------------------------------------

 

  function Inicio() {

    return (

      <>

        <Cabecalho />

 

        <View style={styles.hero}>

          <Text style={styles.heroEtiqueta}>ESPAÇOS COM IDENTIDADE</Text>

 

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

            <Text style={styles.heroBotaoTexto}>

              Meus projetos →

            </Text>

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

            <Text style={styles.resumoNumero}>04</Text>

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

            >

              <Text style={styles.menuNumero}>{item.numero}</Text>

 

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

 

        <Rodape />

      </>

    );

  }

 

  // ------------------------------------------

  // TELA DE PROJETOS

  // ------------------------------------------

 

  function Projetos() {

    return (

      <>

        <Cabecalho />

 

        <TituloSecao

          etiqueta="SEU ESPAÇO, SUAS IDEIAS"

          titulo="Projetos"

          descricao="Seus planejamentos reunidos em um só lugar."

        />

 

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

              style={styles.excluirBotao}

              onPress={cancelarEdicao}

            >

              <Text style={styles.excluirTexto}>Cancelar edição</Text>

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

 

                {projetoSelecionado === item.id && (

                  <>

                    <Text style={styles.projetoDescricao}>

                      {item.descricao || 'Nenhuma descrição adicionada.'}

                    </Text>

 

                    <TouchableOpacity

                      style={[styles.excluirBotao, { backgroundColor: C.verde }]}

                      onPress={() => iniciarEdicao(item)}

                    >

                      <Text style={styles.excluirTexto}>

                        Editar projeto

                      </Text>

                    </TouchableOpacity>

 

                    <TouchableOpacity

                      style={styles.excluirBotao}

                      onPress={() => excluirProjeto(item.id)}

                    >

                      <Text style={styles.excluirTexto}>

                        Excluir projeto

                      </Text>

                    </TouchableOpacity>

                  </>

                )}

 

                {projetoSelecionado !== item.id && (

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

    );

  }

 

  // ------------------------------------------

  // TELA DE INSPIRAÇÕES

  // ------------------------------------------

 

  function Inspiracoes() {

    const categorias = ['Todos', 'Interiores', 'Paisagismo', 'Plantas'];

 

    const filtradas = inspiracoes.filter((item) => {

      const correspondeCategoria =

        categoria === 'Todos' || item.categoria === categoria;

 

      const correspondeBusca =

        item.titulo.toLowerCase().includes(busca.toLowerCase()) ||

        item.descricao.toLowerCase().includes(busca.toLowerCase());

 

      return correspondeCategoria && correspondeBusca;

    });

 

    return (

      <>

        <Cabecalho legenda="REFERÊNCIAS & IDEIAS" />

 

        <TituloSecao

          etiqueta="REPERTÓRIO VISUAL"

          titulo="Inspirações"

          descricao="Ideias para observar, adaptar e levar para seus projetos."

        />

 

        <View style={styles.buscaContainer}>

          <TextInput

            style={styles.buscaInput}

            placeholder="Buscar referências..."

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

          {categorias.map((item) => (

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

 

        <Rodape />

      </>

    );

  }

 

  // ------------------------------------------

  // TELA DE PLANTAS

  // ------------------------------------------

 

  function Plantas() {

    const [plantas, setPlantas] = useState(plantasIniciais);

    const [buscaPlanta, setBuscaPlanta] = useState('');

    const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');

 

    const [nomePlanta, setNomePlanta] = useState('');

    const [categoriaPlanta, setCategoriaPlanta] = useState('Internas');

    const [luz, setLuz] = useState('');

    const [agua, setAgua] = useState('');

    const [imagem, setImagem] = useState('');

 

    const categoriasPlantas = [

      'Todas',

      'Internas',

      'Externas',

      'Fáceis de cuidar',

    ];

 

    // Filtra as plantas pelo nome e pela categoria escolhida.

    const plantasFiltradas = plantas.filter((planta) => {

      const correspondeNome = planta.nome

        .toLowerCase()

        .includes(buscaPlanta.toLowerCase());

 

      const correspondeCategoria =

        categoriaAtiva === 'Todas' ||

        planta.categoria === categoriaAtiva;

 

      return correspondeNome && correspondeCategoria;

    });

 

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

 

      if (

        enderecoImagem &&

        !/^https?:\/\/.+/i.test(enderecoImagem)

      ) {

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

 

    // Remove uma planta.

    // No navegador, usamos window.confirm.

    // No celular, usamos Alert.alert.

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

 

        if (confirmar) {

          remover();

        }

 

        return;

      }

 

      Alert.alert(

        'Excluir planta',

        'Deseja realmente remover esta planta?',

        [

          {

            text: 'Cancelar',

            style: 'cancel',

          },

          {

            text: 'Excluir',

            style: 'destructive',

            onPress: remover,

          },

        ]

      );

    }

 

    return (

      <>

        <Cabecalho legenda="BOTÂNICA & CUIDADOS" />

 

        <View style={styles.plantasConteudo}>

          <TouchableOpacity

            style={styles.voltar}

            onPress={() => navegar('inicio')}

          >

            <Text style={styles.voltarTexto}>← Voltar ao início</Text>

          </TouchableOpacity>

 

          <Text style={styles.etiqueta}>DESCUBRA O MUNDO VERDE</Text>

 

          <Text style={styles.plantasTitulo}>

            Universo das plantas

          </Text>

 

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

            placeholder="Buscar plantas..."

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

 

          <View style={styles.listaTopo}>

            <View>

              <Text style={styles.listaTitulo}>

                Espécies em destaque

              </Text>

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

            <View style={styles.vazio}>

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

 

                    <Text style={styles.plantaNome}>

                      {planta.nome}

                    </Text>

 

                    <Text style={styles.cuidado}>

                      ☀ {planta.luz}

                    </Text>

 

                    <Text style={styles.cuidado}>

                      💧 {planta.agua}

                    </Text>

 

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

 

            <Text style={styles.formTitulo}>

              Adicione uma nova planta

            </Text>

 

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

 

          <View style={styles.rodape}>

            <Text style={styles.rodapeLogo}>lotus.</Text>

            <Text style={styles.rodapeTexto}>

              Cultive ideias. Transforme espaços.

            </Text>

            <Text style={styles.rodapeFinal}>

              FEITO PARA FLORESCER ♡

            </Text>

          </View>

        </View>

      </>

    );

  }

 

  // ------------------------------------------

  // TELA DE PERFIL

  // ------------------------------------------

 

  function Perfil() {

    return (

      <>

        <Cabecalho legenda="SOBRE O APLICATIVO" />

 

        <View style={styles.perfilTopo}>

          <View style={styles.perfilAvatar}>

            <Text style={styles.perfilAvatarTexto}>

              {(usuario?.nome || 'U').charAt(0).toUpperCase()}

            </Text>

          </View>

 

          <Text style={styles.perfilNome}>{usuario?.nome || 'Minha conta'}</Text>

          <Text style={styles.perfilDescricao}>{usuario?.email || ''}</Text>

          <Text style={styles.perfilDescricao}>

            Paisagismo e design de interiores

          </Text>

        </View>

 

        <View style={styles.perfilCard}>

          <Text style={styles.etiqueta}>SUA CONTA</Text>

          <Text style={styles.perfilTitulo}>Olá, {usuario?.nome || 'usuário'}!</Text>

          <Text style={styles.perfilTexto}>

            Seus projetos ficam salvos nesta conta e separados dos projetos de outros usuários.

          </Text>

          <TouchableOpacity style={styles.authBotaoSair} onPress={sairDaConta}>

            <Text style={styles.authBotaoSairTexto}>Sair da conta</Text>

          </TouchableOpacity>

        </View>

 

        <View style={styles.perfilCard}>

          <Text style={styles.etiqueta}>SEU ESPAÇO DE CRIAÇÃO</Text>

 

          <Text style={styles.perfilTitulo}>

            Um pouco sobre o Lotus

          </Text>

 

          <Text style={styles.perfilTexto}>

            O Lotus reúne ferramentas e referências para ajudar

            no planejamento de ambientes e na valorização dos

            espaços por meio do paisagismo e do design de interiores.

          </Text>

 

          <View style={styles.perfilEstatistica}>

            <Text style={styles.perfilNumero}>{projetos.length}</Text>

            <Text style={styles.perfilLegenda}>Projetos registrados</Text>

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

 

        <Rodape />

      </>

    );

  }

 

  // Rodapé reutilizado.

  function Rodape() {

    return (

      <View style={styles.rodape}>

        <Text style={styles.rodapeLogo}>lotus.</Text>

        <Text style={styles.rodapeTexto}>

          Cultive ideias. Transforme espaços.

        </Text>

        <Text style={styles.rodapeFinal}>

          PAISAGISMO & DESIGN DE INTERIORES

        </Text>

      </View>

    );

  }

 

  // ------------------------------------------

  // MENU INFERIOR

  // ------------------------------------------

 

  const paginas = [

    { id: 'inicio', simbolo: '⌂', nome: 'Início' },

    { id: 'projetos', simbolo: '▤', nome: 'Projetos' },

    { id: 'inspiracoes', simbolo: '◈', nome: 'Ideias' },

    { id: 'plantas', simbolo: '❧', nome: 'Plantas' },

    { id: 'perfil', simbolo: '○', nome: 'Perfil' },

  ];

 

  if (carregandoSessao) {

    return (

      <SafeAreaView style={[styles.container, styles.authCentralizar]}>

        <StatusBar style="dark" />

        <Text style={styles.authLogo}>lotus.</Text>

        <Text style={styles.authSubtitulo}>Preparando seu espaço...</Text>

      </SafeAreaView>

    );

  }

 

  if (!usuario) {

    const estaCadastrando = modoAuth === 'cadastro';

 

    return (

      <SafeAreaView style={styles.container}>

        <StatusBar style="dark" />

        <ScrollView

          contentContainerStyle={styles.authPagina}

          keyboardShouldPersistTaps="handled"

          showsVerticalScrollIndicator={false}

        >

          <View style={styles.authCabecalho}>

            <Text style={styles.authLogo}>lotus.</Text>

            <Text style={styles.authSubtitulo}>PAISAGISMO & DESIGN DE INTERIORES</Text>

          </View>

 

          <View style={styles.authCartao}>

            <Text style={styles.authEtiqueta}>SEU ESPAÇO COMEÇA AQUI</Text>

            <Text style={styles.authTitulo}>

              {estaCadastrando ? 'Crie sua conta' : 'Boas-vindas'}

            </Text>

            <Text style={styles.authDescricao}>

              {estaCadastrando

                ? 'Cadastre-se para guardar seus projetos e ideias.'

                : 'Entre na sua conta para continuar seus projetos.'}

            </Text>

 

            {estaCadastrando && (

              <>

                <Text style={styles.authLabel}>Nome completo</Text>

                <TextInput

                  style={styles.authInput}

                  placeholder="Como podemos te chamar?"

                  placeholderTextColor={C.cinza}

                  value={nomeCadastro}

                  onChangeText={setNomeCadastro}

                  autoCapitalize="words"

                />

              </>

            )}

 

            <Text style={styles.authLabel}>E-mail</Text>

            <TextInput

              style={styles.authInput}

              placeholder="seuemail@exemplo.com"

              placeholderTextColor={C.cinza}

              value={emailAuth}

              onChangeText={setEmailAuth}

              keyboardType="email-address"

              autoCapitalize="none"

              autoCorrect={false}

            />

 

            <Text style={styles.authLabel}>Senha</Text>

            <TextInput

              style={styles.authInput}

              placeholder="Digite sua senha"

              placeholderTextColor={C.cinza}

              value={senhaAuth}

              onChangeText={setSenhaAuth}

              secureTextEntry

              autoCapitalize="none"

            />

 

            {estaCadastrando && (

              <>

                <Text style={styles.authLabel}>Confirme sua senha</Text>

                <TextInput

                  style={styles.authInput}

                  placeholder="Digite a senha novamente"

                  placeholderTextColor={C.cinza}

                  value={confirmarSenha}

                  onChangeText={setConfirmarSenha}

                  secureTextEntry

                  autoCapitalize="none"

                />

              </>

            )}

 

            {!!erroAuth && (

              <Text style={styles.authErro}>{erroAuth}</Text>

            )}

 

            <TouchableOpacity

              style={[styles.authBotao, carregandoAuth && styles.authBotaoDesativado]}

              onPress={estaCadastrando ? cadastrarConta : fazerLogin}

              disabled={carregandoAuth}

            >

              <Text style={styles.authBotaoTexto}>

                {carregandoAuth

                  ? 'Aguarde...'

                  : estaCadastrando

                    ? 'Criar minha conta'

                    : 'Entrar'}

              </Text>

            </TouchableOpacity>

 

            <TouchableOpacity

              style={styles.authAlternar}

              onPress={() => {

                setModoAuth(estaCadastrando ? 'login' : 'cadastro');

                setErroAuth('');

                setSenhaAuth('');

                setConfirmarSenha('');

              }}

              disabled={carregandoAuth}

            >

              <Text style={styles.authAlternarTexto}>

                {estaCadastrando

                  ? 'Já tem uma conta? Entrar'

                  : 'Ainda não tem conta? Cadastre-se'}

              </Text>

            </TouchableOpacity>

          </View>

 

          <Text style={styles.authRodape}>Cultive ideias. Transforme espaços.</Text>

        </ScrollView>

      </SafeAreaView>

    );

  }

 

  return (

    <SafeAreaView style={styles.container}>

      <StatusBar style="dark" />

 

      <ScrollView

        key={tela}

        showsVerticalScrollIndicator={false}

        keyboardShouldPersistTaps="handled"

      >

        {tela === 'inicio' && <Inicio />}

        {tela === 'projetos' && <Projetos />}

        {tela === 'inspiracoes' && <Inspiracoes />}

        {tela === 'plantas' && <Plantas />}

        {tela === 'perfil' && <Perfil />}

      </ScrollView>

 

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

// estilos do aplicativo

// ------------------------------------------

 

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: C.fundo,

  },

 

  header: {

    paddingHorizontal: 25,

    paddingTop: 17,

    paddingBottom: 23,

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

    fontSize: 39,

    fontWeight: 'bold',

    letterSpacing: -2,

  },

 

  ponto: {

    color: C.marrom,

  },

 

  avatar: {

    width: 43,

    height: 43,

    borderRadius: 24,

    backgroundColor: C.verdeClaro,

    alignItems: 'center',

    justifyContent: 'center',

  },

 

  avatarTexto: {

    color: C.verde,

    fontSize: 17,

    fontWeight: 'bold',

  },

 

  hero: {

    backgroundColor: C.verde,

    marginHorizontal: 19,

    padding: 27,

    minHeight: 335,

    borderRadius: 4,

    justifyContent: 'center',

    overflow: 'hidden',

  },

 

  heroEtiqueta: {

    color: '#D5DFCE',

    fontSize: 9,

    letterSpacing: 2,

    marginBottom: 20,

  },

 

  heroTitulo: {

    color: C.branco,

    fontSize: 35,

    lineHeight: 43,

    fontWeight: '500',

    maxWidth: 310,

  },

 

  heroDescricao: {

    color: '#E4E9DF',

    fontSize: 13,

    lineHeight: 21,

    marginTop: 16,

    maxWidth: 310,

  },

 

  heroBotao: {

    backgroundColor: C.fundo,

    paddingVertical: 14,

    paddingHorizontal: 18,

    alignSelf: 'flex-start',

    marginTop: 24,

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

    right: 8,

    bottom: 8,

    fontWeight: 'bold',

  },

 

  resumo: {

    marginHorizontal: 22,

    marginTop: 22,

    paddingVertical: 20,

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

    fontSize: 10,

    marginTop: 5,

  },

 

  resumoLinha: {

    width: 1,

    height: 37,

    backgroundColor: C.linha,

  },

 

  secao: {

    marginTop: 34,

    paddingHorizontal: 22,

  },

 

  etiqueta: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

  },

 

  tituloSecaoTexto: {

    color: C.texto,

    fontSize: 24,

    fontWeight: 'bold',

    marginTop: 8,

    marginBottom: 18,

  },

 

  tituloSecao: {

    paddingHorizontal: 23,

    paddingTop: 10,

    paddingBottom: 25,

  },

 

  tituloGrande: {

    color: C.verde,

    fontSize: 34,

    fontWeight: 'bold',

    marginTop: 9,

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

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 10,

    borderBottomWidth: 1,

    borderBottomColor: C.linha,

  },

 

  menuNumero: {

    color: C.marrom,

    fontSize: 13,

    letterSpacing: 1,

  },

 

  menuInfo: {

    flex: 1,

    marginLeft: 17,

  },

 

  menuTitulo: {

    color: C.verde,

    fontSize: 16,

    fontWeight: 'bold',

  },

 

  menuDescricao: {

    color: C.cinza,

    fontSize: 11,

    marginTop: 5,

  },

 

  seta: {

    color: C.marrom,

    fontSize: 20,

  },

 

  dica: {

    marginHorizontal: 20,

    marginTop: 27,

    padding: 23,

    backgroundColor: C.areia,

  },

 

  dicaTitulo: {

    color: C.verde,

    fontSize: 21,

    fontWeight: 'bold',

    lineHeight: 29,

    marginTop: 12,

  },

 

  dicaTexto: {

    color: C.texto,

    fontSize: 12,

    lineHeight: 20,

    marginTop: 10,

  },

 

  formulario: {

    backgroundColor: C.branco,

    marginHorizontal: 19,

    padding: 21,

    borderWidth: 1,

    borderColor: C.linha,

  },

 

  formEtiqueta: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

  },

 

  formTitulo: {

    color: C.verde,

    fontSize: 23,

    fontWeight: 'bold',

    marginTop: 8,

    marginBottom: 12,

  },

 

  formDescricao: {

    color: C.cinza,

    fontSize: 12,

    lineHeight: 19,

    marginTop: 7,

  },

 

  label: {

    color: C.texto,

    fontSize: 12,

    fontWeight: 'bold',

    marginTop: 15,

    marginBottom: 8,

  },

 

  input: {

    backgroundColor: C.fundo,

    borderWidth: 1,

    borderColor: C.linha,

    paddingHorizontal: 13,

    paddingVertical: 13,

    color: C.texto,

    fontSize: 13,

  },

 

  inputGrande: {

    minHeight: 100,

  },

 

  botaoPrincipal: {

    backgroundColor: C.verde,

    padding: 16,

    alignItems: 'center',

    marginTop: 22,

  },

 

  botaoPrincipalTexto: {

    color: C.branco,

    fontSize: 13,

    fontWeight: 'bold',

  },

 

  listaTopo: {

    marginHorizontal: 22,

    marginTop: 30,

    marginBottom: 15,

  },

 

  listaTitulo: {

    color: C.texto,

    fontSize: 19,

    fontWeight: 'bold',

  },

 

  listaDescricao: {

    color: C.cinza,

    fontSize: 11,

    marginTop: 5,

  },

 

  vazio: {

    backgroundColor: C.areia,

    marginHorizontal: 20,

    padding: 27,

    alignItems: 'center',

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

    marginTop: 8,

  },

 

  projetoCard: {

    backgroundColor: C.branco,

    marginHorizontal: 20,

    marginBottom: 12,

    padding: 16,

    flexDirection: 'row',

    alignItems: 'flex-start',

    borderWidth: 1,

    borderColor: C.linha,

  },

 

  projetoNumero: {

    width: 42,

    height: 42,

    backgroundColor: C.verdeClaro,

    alignItems: 'center',

    justifyContent: 'center',

  },

 

  projetoNumeroTexto: {

    color: C.verde,

    fontSize: 21,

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

    marginTop: 5,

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

 

  excluirBotao: {

    alignSelf: 'flex-start',

    marginTop: 12,

    paddingVertical: 8,

    paddingHorizontal: 12,

    backgroundColor: '#F5E9E5',

  },

 

  excluirTexto: {

    color: '#A45C4E',

    fontSize: 11,

    fontWeight: 'bold',

  },

 

  buscaContainer: {

    marginHorizontal: 22,

  },

 

  buscaInput: {

    backgroundColor: C.branco,

    borderWidth: 1,

    borderColor: C.linha,

    padding: 14,

    color: C.texto,

    fontSize: 13,

  },

 

  categorias: {

    marginTop: 17,

    marginBottom: 20,

  },

 

  categoriasConteudo: {

    paddingHorizontal: 22,

    gap: 8,

  },

 

  categoriaBotao: {

    paddingHorizontal: 16,

    paddingVertical: 10,

    backgroundColor: C.areia,

  },

 

  categoriaAtiva: {

    backgroundColor: C.verde,

  },

 

  categoriaTexto: {

    color: C.texto,

    fontSize: 11,

  },

 

  categoriaTextoAtivo: {

    color: C.branco,

  },

 

  inspiracaoCard: {

    backgroundColor: C.branco,

    padding: 22,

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

  },

 

  inspiracaoCategoria: {

    color: C.salvia,

    fontSize: 9,

    letterSpacing: 1,

  },

 

  inspiracaoTitulo: {

    color: C.verde,

    fontSize: 19,

    fontWeight: 'bold',

    marginTop: 18,

  },

 

  inspiracaoDescricao: {

    color: C.cinza,

    fontSize: 12,

    marginTop: 7,

    lineHeight: 19,

  },

 

  // Estilos da tela de plantas

  plantasConteudo: {

    paddingHorizontal: 22,

    paddingBottom: 35,

  },

 

  voltar: {

    marginBottom: 22,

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

    marginTop: 9,

    marginBottom: 8,

  },

 

  plantasHero: {

    backgroundColor: C.verde,

    padding: 23,

    borderRadius: 19,

    minHeight: 190,

    justifyContent: 'center',

    marginTop: 20,

    marginBottom: 30,

  },

 

  plantasHeroEmoji: {

    fontSize: 30,

    marginBottom: 12,

  },

 

  plantasHeroTitulo: {

    color: C.branco,

    fontSize: 23,

    fontWeight: 'bold',

    maxWidth: 260,

  },

 

  plantasHeroDescricao: {

    color: '#E4E9DF',

    fontSize: 12,

    lineHeight: 19,

    marginTop: 9,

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

    borderRadius: 18,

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

  },

 

  plantaNome: {

    color: C.verde,

    fontSize: 14,

    fontWeight: 'bold',

    marginTop: 5,

    marginBottom: 8,

  },

 

  cuidado: {

    color: C.cinza,

    fontSize: 9,

    marginTop: 5,

  },

 

  botaoExcluir: {

    borderTopWidth: 1,

    borderTopColor: C.linha,

    marginTop: 12,

    paddingTop: 9,

  },

 

  botaoExcluirTexto: {

    color: '#A45C4E',

    fontSize: 10,

    fontWeight: '600',

  },

 

  formularioPlantas: {

    backgroundColor: C.verdeClaro,

    padding: 19,

    borderRadius: 18,

    marginTop: 25,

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

 

  // Estilos do perfil

  perfilTopo: {

    alignItems: 'center',

    paddingVertical: 30,

  },

 

  perfilAvatar: {

    width: 82,

    height: 82,

    borderRadius: 45,

    backgroundColor: C.verde,

    alignItems: 'center',

    justifyContent: 'center',

  },

 

  perfilAvatarTexto: {

    color: C.branco,

    fontSize: 35,

    fontWeight: 'bold',

  },

 

  perfilNome: {

    color: C.verde,

    fontSize: 25,

    fontWeight: 'bold',

    marginTop: 13,

  },

 

  perfilDescricao: {

    color: C.cinza,

    fontSize: 12,

    marginTop: 5,

  },

 

  perfilCard: {

    backgroundColor: C.branco,

    marginHorizontal: 20,

    padding: 22,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: C.linha,

  },

 

  perfilTitulo: {

    color: C.verde,

    fontSize: 20,

    fontWeight: 'bold',

    marginTop: 12,

  },

 

  perfilTexto: {

    color: C.cinza,

    fontSize: 12,

    lineHeight: 20,

    marginTop: 10,

  },

 

  perfilEstatistica: {

    borderTopWidth: 1,

    borderTopColor: C.linha,

    marginTop: 20,

    paddingTop: 17,

  },

 

  perfilNumero: {

    color: C.verde,

    fontSize: 27,

    fontWeight: 'bold',

  },

 

  perfilLegenda: {

    color: C.cinza,

    fontSize: 11,

    marginTop: 4,

  },

 

  perfilLink: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    paddingVertical: 15,

    borderBottomWidth: 1,

    borderBottomColor: C.linha,

  },

 

  perfilLinkTexto: {

    color: C.texto,

    fontSize: 13,

  },

 

  rodape: {

    alignItems: 'center',

    paddingTop: 38,

    paddingBottom: 35,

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

    marginTop: 14,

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

 

  // Edição de projetos

editarBotao: {

  alignSelf: 'flex-start',

  marginTop: 12,

  paddingVertical: 8,

  paddingHorizontal: 12,

  backgroundColor: C.verdeClaro,

},

 

editarTexto: {

  color: C.verde,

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

 

// Perfil

perfilCarregando: {

  padding: 40,

  alignItems: 'center',

},

 

fotoCadastro: {

  alignItems: 'center',

  marginTop: 22,

},

 

fotoVazia: {

  width: 105,

  height: 105,

  borderRadius: 55,

  backgroundColor: C.verdeClaro,

  alignItems: 'center',

  justifyContent: 'center',

  borderWidth: 1,

  borderColor: C.salvia,

},

 

fotoVaziaTexto: {

  color: C.verde,

  fontSize: 38,

},

 

fotoPerfil: {

  width: 105,

  height: 105,

  borderRadius: 55,

  backgroundColor: C.verdeClaro,

},

 

perfilAvatarImagem: {

  width: 90,

  height: 90,

  borderRadius: 50,

  backgroundColor: C.verdeClaro,

},

 

avatarImagem: {

  width: '100%',

  height: '100%',

  borderRadius: 25,

},

 

botaoFoto: {

  alignSelf: 'center',

  backgroundColor: C.verdeClaro,

  paddingVertical: 10,

  paddingHorizontal: 17,

  borderRadius: 20,

  marginTop: 13,

},

 

botaoFotoTexto: {

  color: C.verde,

  fontSize: 11,

  fontWeight: 'bold',

},

 

botaoExcluirPerfil: {

  backgroundColor: '#F5E9E5',

  padding: 15,

  alignItems: 'center',

  marginTop: 20,

},

 

botaoExcluirPerfilTexto: {

  color: '#A45C4E',

  fontSize: 12,

  fontWeight: 'bold',

},

});

 

 

 

// TELA DE PLANTAS INTEGRADA AO APLICATIVO LOTUS

function PlantasScreen({ onVoltar }) {

  const [plantas, setPlantas] = useState(plantasIniciais);

  const [busca, setBusca] = useState('');

  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');

 

  const [nome, setNome] = useState('');

  const [categoria, setCategoria] = useState('Internas');

  const [luz, setLuz] = useState('');

  const [agua, setAgua] = useState('');

 

  const categorias = [

    'Todas',

    'Internas',

    'Externas',

    'Fáceis de cuidar',

  ];

 

  const plantasFiltradas = plantas.filter((planta) => {

    const correspondeNome = planta.nome

      .toLowerCase()

      .includes(busca.toLowerCase());

 

    const correspondeCategoria =

      categoriaAtiva === 'Todas' ||

      planta.categoria === categoriaAtiva;

 

    return correspondeNome && correspondeCategoria;

  });

 

  function adicionarPlanta() {

    if (!nome.trim() || !luz.trim() || !agua.trim()) {

      Alert.alert(

        'Faltam informações',

        'Preencha o nome, a iluminação e os cuidados com a água.'

      );

      return;

    }

 

    const novaPlanta = {

      id: Date.now().toString(),

      nome: nome.trim(),

      categoria,

      luz: luz.trim(),

      agua: agua.trim(),

      imagem: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',

    };

 

    setPlantas((lista) => [...lista, novaPlanta]);

 

    setNome('');

    setLuz('');

    setAgua('');

 

    Alert.alert(

      'Planta adicionada!',

      'Sua nova planta foi incluída no catálogo.'

    );

  }

 

  function excluirPlanta(id) {

    Alert.alert(

      'Excluir planta',

      'Deseja realmente remover esta planta?',

      [

        {

          text: 'Cancelar',

          style: 'cancel',

        },

        {

          text: 'Excluir',

          style: 'destructive',

          onPress: () => {

            setPlantas((lista) =>

              lista.filter((planta) => planta.id !== id)

            );

          },

        },

      ]

    );

  }

 

  function campoCategoria(item) {

    return (

      <TouchableOpacity

        key={item}

        style={[

          plantasStyles.filtro,

          categoriaAtiva === item && plantasStyles.filtroAtivo,

        ]}

        onPress={() => setCategoriaAtiva(item)}

      >

        <Text

          style={[

            plantasStyles.filtroTexto,

            categoriaAtiva === item && plantasStyles.filtroTextoAtivo,

          ]}

        >

          {item}

        </Text>

      </TouchableOpacity>

    );

  }

 

  return (

    <ScrollView

      style={plantasStyles.container}

      showsVerticalScrollIndicator={false}

      keyboardShouldPersistTaps="handled"

    >

      {/* CABEÇALHO */}

 

      <View style={plantasStyles.header}>

        <View>

          <Text style={plantasStyles.headerLegenda}>

            PAISAGISMO & DESIGN DE INTERIORES

          </Text>

 

          <Text style={plantasStyles.logo}>

            lotus<Text style={plantasStyles.ponto}>.</Text>

          </Text>

        </View>

 

        <View style={plantasStyles.avatar}>

          <Text style={plantasStyles.avatarTexto}>L</Text>

        </View>

      </View>

 

      <View style={plantasStyles.conteudo}>

 

        <TouchableOpacity

          style={plantasStyles.voltar}

          onPress={onVoltar}

        >

          <Text style={plantasStyles.voltarTexto}>

            ← Voltar ao início

          </Text>

        </TouchableOpacity>

 

        {/* TÍTULO */}

 

        <Text style={plantasStyles.etiqueta}>

          DESCUBRA O MUNDO VERDE

        </Text>

 

        <Text style={plantasStyles.titulo}>

          Universo das plantas

        </Text>

 

        <Text style={plantasStyles.descricao}>

          Conheça espécies, descubra cuidados e encontre

          a planta ideal para transformar seu espaço.

        </Text>

 

        {/* DESTAQUE */}

 

        <View style={plantasStyles.hero}>

          <Text style={plantasStyles.heroEmoji}>🌿</Text>

 

          <Text style={plantasStyles.heroTitulo}>

            Um novo jeito de cultivar vida.

          </Text>

 

          <Text style={plantasStyles.heroDescricao}>

            Pequenos detalhes verdes podem transformar

            qualquer ambiente em um lugar especial.

          </Text>

 

          <Text style={plantasStyles.heroNumero}>01 / 04</Text>

        </View>

 

        {/* PESQUISA */}

 

        <Text style={plantasStyles.secaoTitulo}>

          Encontre sua planta

        </Text>

 

        <TextInput

          style={plantasStyles.pesquisa}

          placeholder="⌕  Buscar plantas..."

          placeholderTextColor={C.cinza}

          value={busca}

          onChangeText={setBusca}

        />

 

        {/* CATEGORIAS */}

 

        <ScrollView

          horizontal

          showsHorizontalScrollIndicator={false}

          style={plantasStyles.categorias}

        >

          {categorias.map(campoCategoria)}

        </ScrollView>

 

        {/* CATÁLOGO */}

 

        <View style={plantasStyles.listaTopo}>

          <View>

            <Text style={plantasStyles.secaoTitulo}>

              Espécies em destaque

            </Text>

 

            <Text style={plantasStyles.listaDescricao}>

              Encontre sua próxima companheira verde.

            </Text>

          </View>

 

          <View style={plantasStyles.contador}>

            <Text style={plantasStyles.contadorTexto}>

              {plantasFiltradas.length}

            </Text>

          </View>

        </View>

 

        <View style={plantasStyles.grade}>

          {plantasFiltradas.map((planta) => (

            <View key={planta.id} style={plantasStyles.cardPlanta}>

 

              <Image

                source={{ uri: planta.imagem }}

                style={plantasStyles.imagemPlanta}

                resizeMode="cover"

              />

 

              <View style={plantasStyles.cardConteudo}>

                <Text style={plantasStyles.plantaCategoria}>

                  {planta.categoria.toUpperCase()}

                </Text>

 

                <Text style={plantasStyles.plantaNome}>

                  {planta.nome}

                </Text>

 

                <Text style={plantasStyles.cuidado}>

                  ☀ {planta.luz}

                </Text>

 

                <Text style={plantasStyles.cuidado}>

                  💧 {planta.agua}

                </Text>

 

                <TouchableOpacity

                  style={plantasStyles.botaoExcluir}

                  onPress={() => excluirPlanta(planta.id)}

                >

                  <Text style={plantasStyles.botaoExcluirTexto}>

                    Remover planta ×

                  </Text>

                </TouchableOpacity>

              </View>

            </View>

          ))}

        </View>

 

        {plantasFiltradas.length === 0 && (

          <View style={plantasStyles.vazio}>

            <Text style={plantasStyles.vazioEmoji}>🍃</Text>

            <Text style={plantasStyles.vazioTitulo}>

              Nenhuma planta encontrada.

            </Text>

            <Text style={plantasStyles.vazioDescricao}>

              Tente pesquisar por outro nome ou categoria.

            </Text>

          </View>

        )}

 

        {/* CADASTRO */}

 

        <View style={plantasStyles.formulario}>

          <Text style={plantasStyles.formEtiqueta}>

            SUA COLEÇÃO VERDE

          </Text>

 

          <Text style={plantasStyles.formTitulo}>

            Adicione uma nova planta

          </Text>

 

          <Text style={plantasStyles.formDescricao}>

            Cadastre novas espécies e organize seu próprio

            catálogo de plantas.

          </Text>

 

          <Text style={plantasStyles.label}>

            Nome da planta *

          </Text>

 

          <TextInput

            style={plantasStyles.input}

            placeholder="Ex.: Samambaia"

            placeholderTextColor={C.cinza}

            value={nome}

            onChangeText={setNome}

          />

 

          <Text style={plantasStyles.label}>

            Categoria

          </Text>

 

          <View style={plantasStyles.opcoes}>

            {categorias.slice(1).map((item) => (

              <TouchableOpacity

                key={item}

                style={[

                  plantasStyles.opcao,

                  categoria === item && plantasStyles.opcaoAtiva,

                ]}

                onPress={() => setCategoria(item)}

              >

                <Text

                  style={[

                    plantasStyles.opcaoTexto,

                    categoria === item && plantasStyles.opcaoTextoAtivo,

                  ]}

                >

                  {item}

                </Text>

              </TouchableOpacity>

            ))}

          </View>

 

          <Text style={plantasStyles.label}>

            Iluminação *

          </Text>

 

          <TextInput

            style={plantasStyles.input}

            placeholder="Ex.: Luz indireta"

            placeholderTextColor={C.cinza}

            value={luz}

            onChangeText={setLuz}

          />

 

          <Text style={plantasStyles.label}>

            Cuidados com a água *

          </Text>

 

          <TextInput

            style={plantasStyles.input}

            placeholder="Ex.: Regar duas vezes por semana"

            placeholderTextColor={C.cinza}

            value={agua}

            onChangeText={setAgua}

          />

 

          <TouchableOpacity

            style={plantasStyles.botaoCriar}

            onPress={adicionarPlanta}

          >

            <Text style={plantasStyles.botaoCriarTexto}>

              + Adicionar planta

            </Text>

          </TouchableOpacity>

        </View>

 

        {/* RODAPÉ */}

 

        <View style={plantasStyles.rodape}>

          <Text style={plantasStyles.rodapeLogo}>lotus.</Text>

 

          <Text style={plantasStyles.rodapeTexto}>

            Cultive ideias. Transforme espaços.

          </Text>

 

          <Text style={plantasStyles.rodapeFinal}>

            FEITO PARA FLORESCER ♡

          </Text>

        </View>

 

      </View>

    </ScrollView>

  );

}

 

const plantasStyles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: C.fundo,

  },

 

  header: {

    paddingHorizontal: 25,

    paddingTop: 17,

    paddingBottom: 23,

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

    fontSize: 39,

    fontWeight: 'bold',

    letterSpacing: -2,

  },

 

  ponto: {

    color: C.marrom,

  },

 

  avatar: {

    width: 43,

    height: 43,

    borderRadius: 24,

    backgroundColor: C.verdeClaro,

    alignItems: 'center',

    justifyContent: 'center',

  },

 

  avatarTexto: {

    color: C.verde,

    fontSize: 17,

    fontWeight: 'bold',

  },

 

  conteudo: {

    paddingHorizontal: 22,

    paddingBottom: 35,

  },

 

  voltar: {

    marginBottom: 22,

  },

 

  voltarTexto: {

    color: C.verde,

    fontSize: 13,

    fontWeight: 'bold',

  },

 

  etiqueta: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

  },

 

  titulo: {

    color: C.verde,

    fontSize: 31,

    fontWeight: 'bold',

    marginTop: 9,

  },

 

  descricao: {

    color: C.cinza,

    fontSize: 13,

    lineHeight: 21,

    marginTop: 9,

    marginBottom: 22,

  },

 

  hero: {

    backgroundColor: C.verde,

    padding: 23,

    borderRadius: 19,

    minHeight: 190,

    justifyContent: 'center',

    overflow: 'hidden',

    marginBottom: 30,

  },

 

  heroEmoji: {

    fontSize: 30,

    marginBottom: 12,

  },

 

  heroTitulo: {

    color: C.branco,

    fontSize: 23,

    fontWeight: 'bold',

    maxWidth: 260,

  },

 

  heroDescricao: {

    color: '#E4E9DF',

    fontSize: 12,

    lineHeight: 19,

    marginTop: 9,

    maxWidth: 280,

  },

 

  heroNumero: {

    color: '#D5DFCE',

    fontSize: 9,

    letterSpacing: 2,

    marginTop: 15,

    alignSelf: 'flex-end',

  },

 

  secaoTitulo: {

    color: C.texto,

    fontSize: 19,

    fontWeight: 'bold',

  },

 

  pesquisa: {

    backgroundColor: C.branco,

    borderRadius: 11,

    borderWidth: 1,

    borderColor: C.linha,

    padding: 14,

    marginTop: 14,

    color: C.texto,

    fontSize: 13,

  },

 

  categorias: {

    marginTop: 16,

    marginBottom: 27,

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

 

  listaTopo: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginBottom: 16,

  },

 

  listaDescricao: {

    color: C.cinza,

    fontSize: 11,

    marginTop: 5,

  },

 

  contador: {

    backgroundColor: C.verdeClaro,

    width: 34,

    height: 34,

    borderRadius: 18,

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

  },

 

  plantaNome: {

    color: C.verde,

    fontSize: 14,

    fontWeight: 'bold',

    marginTop: 5,

    marginBottom: 8,

  },

 

  cuidado: {

    color: C.cinza,

    fontSize: 9,

    marginTop: 5,

  },

 

  botaoExcluir: {

    borderTopWidth: 1,

    borderTopColor: C.linha,

    marginTop: 12,

    paddingTop: 9,

  },

 

  botaoExcluirTexto: {

    color: '#A45C4E',

    fontSize: 10,

    fontWeight: '600',

  },

 

  vazio: {

    backgroundColor: C.areia,

    padding: 25,

    borderRadius: 15,

    alignItems: 'center',

    marginBottom: 20,

  },

 

  vazioEmoji: {

    fontSize: 32,

  },

 

  vazioTitulo: {

    color: C.verde,

    fontWeight: 'bold',

    marginTop: 10,

  },

 

  vazioDescricao: {

    color: C.cinza,

    fontSize: 11,

    marginTop: 6,

    textAlign: 'center',

  },

 

  formulario: {

    backgroundColor: C.verdeClaro,

    padding: 19,

    borderRadius: 18,

    marginTop: 25,

  },

 

  formEtiqueta: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

  },

 

  formTitulo: {

    color: C.verde,

    fontSize: 21,

    fontWeight: 'bold',

    marginTop: 9,

  },

 

  formDescricao: {

    color: C.cinza,

    fontSize: 12,

    lineHeight: 19,

    marginTop: 7,

  },

 

  label: {

    color: C.texto,

    fontSize: 12,

    fontWeight: 'bold',

    marginTop: 17,

    marginBottom: 8,

  },

 

  input: {

    backgroundColor: C.branco,

    borderWidth: 1,

    borderColor: C.linha,

    borderRadius: 10,

    padding: 13,

    color: C.texto,

    fontSize: 13,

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

 

  rodape: {

    alignItems: 'center',

    paddingTop: 37,

    paddingBottom: 20,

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

    marginTop: 14,

  },

 

  // Autenticação: login e cadastro

  authCentralizar: {

    alignItems: 'center',

    justifyContent: 'center',

  },

  authPagina: {

    flexGrow: 1,

    justifyContent: 'center',

    paddingHorizontal: 22,

    paddingVertical: 35,

  },

  authCabecalho: {

    alignItems: 'center',

    marginBottom: 25,

  },

  authLogo: {

    color: C.verde,

    fontSize: 48,

    fontWeight: 'bold',

    letterSpacing: -2,

  },

  authSubtitulo: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

    marginTop: 5,

    textAlign: 'center',

  },

  authCartao: {

    backgroundColor: C.branco,

    padding: 23,

    borderWidth: 1,

    borderColor: C.linha,

  },

  authEtiqueta: {

    color: C.marrom,

    fontSize: 9,

    letterSpacing: 2,

  },

  authTitulo: {

    color: C.verde,

    fontSize: 28,

    fontWeight: 'bold',

    marginTop: 10,

  },

  authDescricao: {

    color: C.cinza,

    fontSize: 12,

    lineHeight: 19,

    marginTop: 7,

    marginBottom: 10,

  },

  authLabel: {

    color: C.texto,

    fontSize: 12,

    fontWeight: 'bold',

    marginTop: 15,

    marginBottom: 7,

  },

  authInput: {

    backgroundColor: C.fundo,

    borderWidth: 1,

    borderColor: C.linha,

    paddingHorizontal: 13,

    paddingVertical: 14,

    color: C.texto,

    fontSize: 13,

    borderRadius: 4,

  },

  authErro: {

    color: '#A45C4E',

    fontSize: 12,

    lineHeight: 18,

    marginTop: 13,

  },

  authBotao: {

    backgroundColor: C.verde,

    padding: 16,

    alignItems: 'center',

    marginTop: 22,

    borderRadius: 4,

  },

  authBotaoDesativado: {

    opacity: 0.6,

  },

  authBotaoTexto: {

    color: C.branco,

    fontSize: 13,

    fontWeight: 'bold',

  },

  authAlternar: {

    alignItems: 'center',

    paddingVertical: 17,

  },

  authAlternarTexto: {

    color: C.verde,

    fontSize: 12,

    fontWeight: 'bold',

    textAlign: 'center',

  },

  authRodape: {

    color: C.cinza,

    fontSize: 11,

    textAlign: 'center',

    marginTop: 25,

  },

  authBotaoSair: {

    backgroundColor: '#F5E9E5',

    padding: 14,

    alignItems: 'center',

    marginTop: 17,

  },

  authBotaoSairTexto: {

    color: '#A45C4E',

    fontSize: 12,

    fontWeight: 'bold',

  },

});