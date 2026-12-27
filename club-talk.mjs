// The server stores preset keys only. Each reader can pick their own language.
export const languages={en:"English",es:"Español",fr:"Français",de:"Deutsch",it:"Italiano",pt:"Português",ja:"日本語",ko:"한국어",zh:"中文"};
const keys="hello welcome gg nice thanks battle hunt scan help ready cheer goal team rematch wellplayed".split(" ");
const lines={
  en:"Hello, Seekers!|Welcome to the club!|Good game!|Great find!|Thanks for helping!|Anyone up for a friendly battle?|Let’s hunt Abyssalord!|Let’s scan together!|Can someone help with our goal?|I’m ready!|You’ve got this!|Let’s finish our weekly goal!|What a team!|Rematch?|Brilliant move!",
  es:"¡Hola, equipo!|¡Te damos la bienvenida al club!|¡Buena partida!|¡Gran hallazgo!|¡Gracias por ayudar!|¿Alguien quiere un combate amistoso?|¡A por Abyssalord!|¡Vamos a escanear juntos!|¿Alguien ayuda con la meta?|¡Ya estoy!|¡Tú puedes!|¡Completemos la meta semanal!|¡Qué equipo!|¿Revancha?|¡Gran jugada!",
  fr:"Salut les Seekers !|Bienvenue au club !|Belle partie !|Belle trouvaille !|Merci pour ton aide !|Un combat amical ?|Chassons Abyssalord !|Scannons ensemble !|Qui peut aider à atteindre notre objectif ?|On peut y aller !|Tu vas y arriver !|Finissons l’objectif de la semaine !|Quelle équipe !|Une revanche ?|Bien joué !",
  de:"Hallo, Seekers!|Willkommen im Club!|Gutes Spiel!|Toller Fund!|Danke für die Hilfe!|Lust auf einen Freundschaftskampf?|Jagen wir Abyssalord!|Scannen wir gemeinsam!|Wer hilft beim Clubziel?|Ich bin bereit!|Du schaffst das!|Holen wir das Wochenziel!|Was für ein Team!|Revanche?|Starker Zug!",
  it:"Ciao, Seekers!|Benvenuto nel club!|Bella partita!|Che scoperta!|Grazie per l’aiuto!|Chi vuole una sfida amichevole?|A caccia di Abyssalord!|Scansioniamo insieme!|Chi ci aiuta con l’obiettivo?|Ci sono!|Puoi farcela!|Completiamo l’obiettivo settimanale!|Che squadra!|Rivincita?|Ottima mossa!",
  pt:"Olá, Seekers!|Boas-vindas ao clube!|Bom jogo!|Grande descoberta!|Obrigado pela ajuda!|Alguém quer uma batalha amigável?|Vamos caçar Abyssalord!|Vamos escanear juntos!|Quem ajuda com a meta?|Estou a postos!|Você consegue!|Vamos cumprir a meta semanal!|Que equipe!|Revanche?|Bela jogada!",
  ja:"みんな、こんにちは！|クラブへようこそ！|対戦ありがとう！|すごい発見！|助けてくれてありがとう！|誰かフレンド対戦しよう！|Abyssalordを倒そう！|一緒にスキャンしよう！|目標達成を手伝ってくれる？|準備できたよ！|きっとできる！|週間目標を達成しよう！|最高のチーム！|もう一度対戦する？|見事な一手！",
  ko:"다들 안녕!|클럽에 온 걸 환영해요!|좋은 경기였어요!|멋진 발견이에요!|도와줘서 고마워요!|친선 대결 할 사람 있나요?|Abyssalord를 사냥해요!|함께 스캔해요!|목표 달성을 도와줄래요?|준비됐어요!|할 수 있어요!|주간 목표를 달성해요!|최고의 팀!|한 번 더 할까요?|멋진 한 수!",
  zh:"大家好！|欢迎加入俱乐部！|打得好！|好发现！|谢谢你的帮助！|有人想打友谊赛吗？|一起挑战 Abyssalord！|一起扫描吧！|谁能帮忙完成目标？|我准备好了！|你能行！|一起完成每周目标！|最棒的团队！|再来一局？|这招真棒！"
};
export function phrases(lang) {
  const words=(lines[lang]||lines.en).split("|");
  return Object.fromEntries(keys.map((key,i)=>[key,words[i]]));
}
