import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

// Cores da tela
const cores = {
  fundo: '#F5F3EC',
  branco: '#FFFFFF',
  verde: '#405B46',
  verdeEscuro: '#304735',
  salvia: '#84977D',
  verdeClaro: '#E5EBE1',
  texto: '#303A30',
  textoClaro: '#7A8278',
  linha: '#DDE2D8',
  vermelho: '#A45C4E',
  areia: '#EFEDE4',
};

// Chave usada para guardar as plantas
const chave_plantas = '@lotus_plantas';

// Imagem padrão para quando não houver link informado
const imagemPadrao =
  'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600';

// Fotos de referência das espécies iniciais.
const imagensPorPlanta = {
  'costela de adao': 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=1000&q=85',
  'jiboia': 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b47?auto=format&fit=crop&w=1000&q=85',
  'espada de sao jorge': 'https://images.unsplash.com/photo-1593482892290-f54927ae2b3d?auto=format&fit=crop&w=1000&q=85',
  'lirio da paz': 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?auto=format&fit=crop&w=1000&q=85',
};

function normalizarNomePlanta(nome = '') {
  return nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function obterFontesImagem(planta) {
  const nome = normalizarNomePlanta(planta.nome);
  const imagemEspecifica = imagensPorPlanta[nome];
  const imagemPersonalizada =
    planta.imagem && planta.imagem !== imagemPadrao
      ? planta.imagem
      : null;

  // Evita repetir links e tenta a foto da espécie antes da imagem genérica.
  return [...new Set([
    imagemPersonalizada,
    imagemEspecifica,
    imagemPadrao,
  ].filter(Boolean))];
}

export default function PlantasScreen({ onVoltar }) {
  // A coleção começa vazia
  const [plantas, setPlantas] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');

  // Campos do formulário
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Internas');
  const [luz, setLuz] = useState('');
  const [agua, setAgua] = useState('');
  const [imagem, setImagem] = useState('');

  const [confirmarExclusao, setConfirmarExclusao] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [tentativasImagem, setTentativasImagem] = useState({});

  const categorias = [
    'Todas',
    'Internas',
    'Externas',
    'Fáceis de cuidar',
  ];

  // Carrega as plantas salvas quando a tela é aberta
  useEffect(() => {
    async function carregarPlantas() {
      try {
        const dadosSalvos = await AsyncStorage.getItem(chave_plantas);

        if (dadosSalvos !== null) {
          const listaSalva = JSON.parse(dadosSalvos);

          if (Array.isArray(listaSalva)) {
            setPlantas(listaSalva);
          }
        }
      } catch (erro) {
        console.log('Erro ao carregar plantas:', erro);
        setMensagem('Não foi possível carregar suas plantas.');
      } finally {
        setCarregando(false);
      }
    }

    carregarPlantas();
  }, []);

  // Salva automaticamente sempre que a coleção mudar
  useEffect(() => {
    async function salvarPlantas() {
      if (carregando) return;

      try {
        await AsyncStorage.setItem(
          chave_plantas,
          JSON.stringify(plantas)
        );
      } catch (erro) {
        console.log('Erro ao salvar plantas:', erro);
        setMensagem('Não foi possível salvar suas alterações.');
      }
    }

    salvarPlantas();
  }, [plantas, carregando]);

  // Pesquisa e filtro de categorias
  const plantasFiltradas = plantas.filter((planta) => {
    const combinaComBusca = planta.nome
      .toLowerCase()
      .includes(busca.toLowerCase());

    const combinaComCategoria =
      categoriaAtiva === 'Todas' ||
      planta.categoria === categoriaAtiva;

    return combinaComBusca && combinaComCategoria;
  });

  // Adiciona uma nova planta
  function adicionarPlanta() {
    if (!nome.trim() || !luz.trim() || !agua.trim()) {
      setMensagem('Preencha o nome, a iluminação e a frequência de rega.');
      return;
    }

    const enderecoImagem = imagem.trim();

    if (
      enderecoImagem &&
      !/^https?:\/\/.+/i.test(enderecoImagem)
    ) {
      setMensagem('Informe um link de imagem válido.');
      return;
    }

    const novaPlanta = {
      id: `${Date.now()}-${Math.random()}`,
      nome: nome.trim(),
      categoria,
      luz: luz.trim(),
      agua: agua.trim(),
      imagem: enderecoImagem || imagemPadrao,
    };

    // Adiciona a planta à coleção.
    // O useEffect salva a nova lista automaticamente.
    setPlantas((listaAtual) => [...listaAtual, novaPlanta]);

    // Limpa os campos do formulário
    setNome('');
    setCategoria('Internas');
    setLuz('');
    setAgua('');
    setImagem('');

    setMensagem('Sua plantinha foi adicionada e salva! 🌿');
  }

  // Exclui uma planta da coleção
  function excluirPlanta(id) {
    setPlantas((listaAtual) =>
      listaAtual.filter((planta) => planta.id !== id)
    );

    setConfirmarExclusao(null);
    setMensagem('Planta removida da sua coleção.');
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudo}
      >
        {/* Cabeçalho */}
        <View style={styles.cabecalho}>
          {onVoltar && (
            <TouchableOpacity
              style={styles.botaoVoltar}
              onPress={onVoltar}
            >
              <Text style={styles.textoVoltar}>‹ Voltar</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.subtitulo}>
            SEU CANTINHO VERDE
          </Text>

          <Text style={styles.titulo}>
            Minhas plantas 🌿
          </Text>

          <Text style={styles.descricao}>
            Organize sua coleção e acompanhe o cuidado com suas plantinhas.
          </Text>
        </View>

        {/* Resumo da coleção */}
        <View style={styles.resumo}>
          <View>
            <Text style={styles.resumoNumero}>
              {plantas.length}
            </Text>

            <Text style={styles.resumoTexto}>
              Plantas cadastradas
            </Text>
          </View>

          <Text style={styles.resumoIcone}>🪴</Text>
        </View>

        {/* Pesquisa */}
        <View style={styles.buscaContainer}>
          <Text style={styles.iconeBusca}>⌕</Text>

          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar uma plantinha..."
            placeholderTextColor={cores.textoClaro}
            value={busca}
            onChangeText={setBusca}
          />
        </View>

        {/* Categorias */}
        <Text style={styles.tituloSecao}>
          Categorias
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listaCategorias}
        >
          {categorias.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.botaoCategoria,
                categoriaAtiva === item && styles.categoriaSelecionada,
              ]}
              onPress={() => setCategoriaAtiva(item)}
            >
              <Text
                style={[
                  styles.textoCategoria,
                  categoriaAtiva === item &&
                    styles.textoCategoriaSelecionada,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Minha coleção */}
        <View style={styles.tituloLista}>
          <Text style={styles.tituloSecao}>
            Minha coleção
          </Text>

          <Text style={styles.quantidade}>
            {plantasFiltradas.length} plantas
          </Text>
        </View>

        {carregando ? (
          <View style={styles.vazio}>
            <ActivityIndicator size="large" color={cores.verde} />
            <Text style={styles.vazioDescricao}>
              Carregando sua coleção...
            </Text>
          </View>
        ) : plantasFiltradas.length === 0 ? (
          <View style={styles.vazio}>
            <Text style={styles.vazioIcone}>🌱</Text>

            <Text style={styles.vazioTitulo}>
              {plantas.length === 0
                ? 'Seu jardim está esperando por você!'
                : 'Nenhuma planta encontrada'}
            </Text>

            <Text style={styles.vazioDescricao}>
              {plantas.length === 0
                ? 'Você ainda não cadastrou nenhuma planta. Adicione sua primeira plantinha no formulário abaixo.'
                : 'Experimente outra busca ou escolha uma categoria diferente.'}
            </Text>
          </View>
        ) : (
          plantasFiltradas.map((planta) => (
            <View key={planta.id} style={styles.cardPlanta}>
              {(() => {
                const fontes = obterFontesImagem(planta);
                const tentativa = tentativasImagem[planta.id] || 0;

                if (tentativa >= fontes.length) {
                  return (
                    <View style={[styles.imagemPlanta, styles.imagemReserva]}>
                      <Text style={styles.imagemReservaIcone}>🌿</Text>
                      <Text style={styles.imagemReservaTexto}>
                        {planta.nome}
                      </Text>
                    </View>
                  );
                }

                return (
                  <Image
                    source={{ uri: fontes[tentativa] }}
                    style={styles.imagemPlanta}
                    resizeMode="cover"
                    onError={() =>
                      setTentativasImagem((estado) => ({
                        ...estado,
                        [planta.id]: tentativa + 1,
                      }))
                    }
                  />
                );
              })()}

              <View style={styles.informacoesPlanta}>
                <Text style={styles.nomePlanta}>
                  {planta.nome}
                </Text>

                <Text style={styles.categoriaPlanta}>
                  {planta.categoria}
                </Text>

                <View style={styles.detalhePlanta}>
                  <Text style={styles.iconeDetalhe}>☀</Text>
                  <Text style={styles.textoDetalhe}>
                    {planta.luz}
                  </Text>
                </View>

                <View style={styles.detalhePlanta}>
                  <Text style={styles.iconeDetalhe}>💧</Text>
                  <Text style={styles.textoDetalhe}>
                    {planta.agua}
                  </Text>
                </View>

                {/* Confirmação de exclusão */}
                {confirmarExclusao === planta.id ? (
                  <View style={styles.confirmacao}>
                    <Text style={styles.confirmacaoTexto}>
                      Deseja mesmo remover esta planta?
                    </Text>

                    <View style={styles.botoesConfirmacao}>
                      <TouchableOpacity
                        style={styles.botaoCancelar}
                        onPress={() => setConfirmarExclusao(null)}
                      >
                        <Text style={styles.textoCancelar}>
                          Cancelar
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.botaoConfirmar}
                        onPress={() => excluirPlanta(planta.id)}
                      >
                        <Text style={styles.textoConfirmar}>
                          Excluir
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.botaoExcluir}
                    onPress={() => setConfirmarExclusao(planta.id)}
                  >
                    <Text style={styles.botaoExcluirTexto}>
                      Remover planta ×
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}

        {/* Formulário */}
        <View style={styles.formulario}>
          <Text style={styles.tituloFormulario}>
            Adicionar uma planta 🌱
          </Text>

          <Text style={styles.descricaoFormulario}>
            Cada plantinha tem sua história. Registre a sua aqui!
          </Text>

          <Text style={styles.label}>Nome da planta</Text>

          <TextInput
            style={styles.input}
            placeholder="Ex: Samambaia"
            placeholderTextColor={cores.textoClaro}
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.label}>Categoria</Text>

          <View style={styles.opcoesCategoria}>
            {[
              'Internas',
              'Externas',
              'Fáceis de cuidar',
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.opcaoCategoria,
                  categoria === item && styles.opcaoCategoriaAtiva,
                ]}
                onPress={() => setCategoria(item)}
              >
                <Text
                  style={[
                    styles.textoOpcaoCategoria,
                    categoria === item &&
                      styles.textoOpcaoCategoriaAtiva,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Iluminação</Text>

          <TextInput
            style={styles.input}
            placeholder="Ex: Luz indireta"
            placeholderTextColor={cores.textoClaro}
            value={luz}
            onChangeText={setLuz}
          />

          <Text style={styles.label}>Frequência de rega</Text>

          <TextInput
            style={styles.input}
            placeholder="Ex: 2 vezes por semana"
            placeholderTextColor={cores.textoClaro}
            value={agua}
            onChangeText={setAgua}
          />

          <Text style={styles.label}>
            Link da imagem da planta
          </Text>

          <TextInput
            style={styles.input}
            placeholder="https://blog.plantie.com.br/wp-content/uploads/2022/06/como-cuidar-da-jiboia-verde.jpg"
            placeholderTextColor={cores.textoClaro}
            value={imagem}
            onChangeText={setImagem}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.ajudaImagem}>
            Cole o endereço direto de uma imagem. Se deixar vazio, usaremos uma imagem padrão.
          </Text>

          {/* Prévia da imagem */}
          {imagem.trim() !== '' && (
            <View style={styles.previaContainer}>
              <Text style={styles.previaTitulo}>
                Pré-visualização
              </Text>

              <Image
                source={{ uri: imagem.trim() }}
                style={styles.previaImagem}
                resizeMode="cover"
                onError={() =>
                  setMensagem('Não foi possível carregar essa imagem. Confira o link.')
                }
              />
            </View>
          )}

          {mensagem !== '' && (
            <Text style={styles.mensagem}>
              {mensagem}
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.botaoAdicionar,
              carregando && styles.botaoDesativado,
            ]}
            onPress={adicionarPlanta}
            disabled={carregando}
          >
            <Text style={styles.textoBotaoAdicionar}>
              + Adicionar planta
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.rodape}>
          Cultive carinho, floresça todos os dias. 💚
        </Text>
      </ScrollView>
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },

  cabecalho: {
    marginBottom: 20,
  },

  botaoVoltar: {
    marginBottom: 18,
  },

  textoVoltar: {
    color: cores.verde,
    fontSize: 16,
    fontWeight: '600',
  },

  subtitulo: {
    color: cores.salvia,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 7,
  },

  titulo: {
    color: cores.verdeEscuro,
    fontSize: 27,
    fontWeight: 'bold',
  },

  descricao: {
    color: cores.textoClaro,
    fontSize: 13,
    marginTop: 6,
  },

  resumo: {
    backgroundColor: cores.verde,
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  resumoNumero: {
    color: cores.branco,
    fontSize: 30,
    fontWeight: 'bold',
  },

  resumoTexto: {
    color: cores.branco,
    fontSize: 12,
    marginTop: 3,
  },

  resumoIcone: {
    fontSize: 38,
  },

  buscaContainer: {
    backgroundColor: cores.branco,
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: cores.linha,
  },

  iconeBusca: {
    color: cores.salvia,
    fontSize: 25,
    marginRight: 8,
  },

  inputBusca: {
    flex: 1,
    paddingVertical: 14,
    color: cores.texto,
    fontSize: 13,
  },

  tituloSecao: {
    color: cores.verdeEscuro,
    fontSize: 18,
    fontWeight: 'bold',
  },

  listaCategorias: {
    gap: 8,
    paddingVertical: 13,
  },

  botaoCategoria: {
    backgroundColor: cores.branco,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: cores.linha,
  },

  categoriaSelecionada: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoCategoria: {
    color: cores.textoClaro,
    fontSize: 11,
    fontWeight: '600',
  },

  textoCategoriaSelecionada: {
    color: cores.branco,
  },

  tituloLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 14,
  },

  quantidade: {
    color: cores.textoClaro,
    fontSize: 11,
  },

  cardPlanta: {
    backgroundColor: cores.branco,
    borderRadius: 19,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: cores.linha,
    shadowColor: '#304735',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },

  imagemPlanta: {
    width: '100%',
    height: 190,
    backgroundColor: cores.verdeClaro,
  },

  imagemReserva: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#E8EDE3',
  },

  imagemReservaIcone: {
    fontSize: 42,
  },

  imagemReservaTexto: {
    color: cores.verde,
    fontSize: 12,
    fontWeight: '600',
  },

  informacoesPlanta: {
    padding: 17,
  },

  nomePlanta: {
    color: cores.verdeEscuro,
    fontSize: 18,
    fontWeight: 'bold',
  },

  categoriaPlanta: {
    color: cores.salvia,
    fontSize: 11,
    marginTop: 4,
    marginBottom: 12,
  },

  detalhePlanta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },

  iconeDetalhe: {
    fontSize: 13,
    marginRight: 8,
  },

  textoDetalhe: {
    color: cores.textoClaro,
    fontSize: 12,
  },

  botaoExcluir: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F8EDEA',
    borderRadius: 8,
  },

  botaoExcluirTexto: {
    color: cores.vermelho,
    fontSize: 11,
    fontWeight: 'bold',
  },

  confirmacao: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: cores.linha,
  },

  confirmacaoTexto: {
    color: cores.texto,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 9,
  },

  botoesConfirmacao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },

  botaoCancelar: {
    flex: 1,
    backgroundColor: cores.areia,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  textoCancelar: {
    color: cores.verde,
    fontSize: 11,
    fontWeight: 'bold',
  },

  botaoConfirmar: {
    flex: 1,
    backgroundColor: cores.vermelho,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  textoConfirmar: {
    color: cores.branco,
    fontSize: 11,
    fontWeight: 'bold',
  },

  vazio: {
    backgroundColor: cores.branco,
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: cores.linha,
  },

  vazioIcone: {
    fontSize: 35,
    marginBottom: 10,
  },

  vazioTitulo: {
    color: cores.verdeEscuro,
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },

  vazioDescricao: {
    color: cores.textoClaro,
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 18,
  },

  formulario: {
    backgroundColor: cores.branco,
    borderRadius: 18,
    padding: 18,
    marginTop: 15,
    borderWidth: 1,
    borderColor: cores.linha,
  },

  tituloFormulario: {
    color: cores.verdeEscuro,
    fontSize: 19,
    fontWeight: 'bold',
  },

  descricaoFormulario: {
    color: cores.textoClaro,
    fontSize: 11,
    marginTop: 5,
    marginBottom: 18,
  },

  label: {
    color: cores.verdeEscuro,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 7,
    marginTop: 12,
  },

  input: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.linha,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 12,
    color: cores.texto,
  },

  opcoesCategoria: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  opcaoCategoria: {
    borderWidth: 1,
    borderColor: cores.linha,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 11,
    backgroundColor: cores.fundo,
  },

  opcaoCategoriaAtiva: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoOpcaoCategoria: {
    color: cores.textoClaro,
    fontSize: 10,
  },

  textoOpcaoCategoriaAtiva: {
    color: cores.branco,
    fontWeight: 'bold',
  },

  ajudaImagem: {
    color: cores.textoClaro,
    fontSize: 10,
    marginTop: 6,
    lineHeight: 16,
  },

  previaContainer: {
    marginTop: 12,
  },

  previaTitulo: {
    color: cores.verde,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  previaImagem: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    backgroundColor: cores.verdeClaro,
  },

  mensagem: {
    color: cores.verde,
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },

  botaoAdicionar: {
    backgroundColor: cores.verde,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },

  botaoDesativado: {
    opacity: 0.5,
  },

  textoBotaoAdicionar: {
    color: cores.branco,
    fontSize: 13,
    fontWeight: 'bold',
  },

  rodape: {
    color: cores.salvia,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 25,
  },
});
