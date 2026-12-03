
import AsyncStorage from '@react-native-async-storage/async-storage';

const chave_projetos = '@lotus:projetos';

export async function salvarProjetos(projetos) {
  try {
    await AsyncStorage.setItem(
      chave_projetos,
      JSON.stringify(projetos)
    );
  } catch (error) {
    console.error('Erro ao salvar projetos:', error);
  }
}

export async function carregarProjetos() {
  try {
    const dados = await AsyncStorage.getItem(chave_projetos);
    return dados ? JSON.parse(dados) : [];
  } catch (error) {
    console.error('Erro ao carregar projetos:', error);
    return [];
  }
}