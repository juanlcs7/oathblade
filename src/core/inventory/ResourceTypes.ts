export type ResourceId =
  | 'runes'
  | 'coins'
  | 'refineMaterials'
  | 'bossFragments'
  | 'mysteriousShards'
  | 'rarePieceShards'
  | 'epicPieceShards'
  | 'patronos'

export type ResourceWallet = Record<ResourceId, number>
export type WalletState = ResourceWallet

export const DEFAULT_INITIAL_PATRONOS = 120

interface ResourceInfo {
  id: ResourceId
  name: string
  description: string
  category: 'currency' | 'refining' | 'awakening' | 'shard' | 'premium'
}

export const RESOURCE_CATALOG: Record<ResourceId, ResourceInfo> = {
  runes: { id: 'runes', name: 'Runas de Duelo', description: 'Obtidas em vitórias no Clube de Duelos. Trocadas por recursos na Oficina.', category: 'currency' },
  coins: { id: 'coins', name: 'Moedas', description: 'Pagam o treinamento e os serviços da oficina.', category: 'currency' },
  refineMaterials: { id: 'refineMaterials', name: 'Materiais de Refino', description: 'Elevam o nível das peças e alimentam fusões.', category: 'refining' },
  bossFragments: { id: 'bossFragments', name: 'Fragmentos de Boss', description: 'Despertam peças nos marcos de evolução.', category: 'awakening' },
  mysteriousShards: { id: 'mysteriousShards', name: 'Estilhaços Misteriosos', description: 'Relíquias antigas transmutáveis em fragmentos de boss.', category: 'shard' },
  rarePieceShards: { id: 'rarePieceShards', name: 'Estilhaços de Peça Rara', description: 'Usados na forja de uma empunhadura rara.', category: 'shard' },
  epicPieceShards: { id: 'epicPieceShards', name: 'Estilhaços de Peça Épica', description: 'Usados na forja de uma ponta épica.', category: 'shard' },
  patronos: { id: 'patronos', name: 'Patronos', description: 'Moeda astral premium usada para expandir páginas do inventário e abrir Baús Astrais.', category: 'premium' },
}
