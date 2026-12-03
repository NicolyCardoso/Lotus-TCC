
import AsyncStorage from '@react-native-async-storage/async-storage';

const chave_projetos = '@lotus:projetos';

// Busca os projetos salvos
export async function carregarProjetos() {
  try {
    const dados = await AsyncStorage.getItem(chave_projetos);

    return dados ? JSON.parse(dados) : [];
  } catch (error) {
    console.error('Erro ao carregar projetos:', error);
    return [];
  }
}

// Salva a lista de projetos
export async function salvarProjetos(projetos) {
  try {
    await AsyncStorage.setItem(
      chave_projetos,
      JSON.stringify(projetos)
    );

    return true;
  } catch (error) {
    console.error('Erro ao salvar projetos:', error);
    return false;
  }
}

// Atualiza as informações de um projeto pelo ID
export async function atualizarProjeto(id, dadosAtualizados) {
  try {
    const projetos = await carregarProjetos();

    const projetosAtualizados = projetos.map((projeto) => {
      if (String(projeto.id) === String(id)) {
        return {
          ...projeto,
          ...dadosAtualizados,
        };
      }

      return projeto;
    });

    await AsyncStorage.setItem(
      chave_projetos,
      JSON.stringify(projetosAtualizados)
    );

    return projetosAtualizados;
  } catch (error) {
    console.error('Erro ao atualizar projeto:', error);
    return null;
  }
}

// Exclui um projeto pelo ID
export async function excluirProjeto(id) {
  try {
    const projetos = await carregarProjetos();

    const projetosAtualizados = projetos.filter(
      (projeto) => String(projeto.id) !== String(id)
    );

    await AsyncStorage.setItem(
      chave_projetos,
      JSON.stringify(projetosAtualizados)
    );

    return projetosAtualizados;
  } catch (error) {
    console.error('Erro ao excluir projeto:', error);
    return null;
  }
}
