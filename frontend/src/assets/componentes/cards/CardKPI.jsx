import styles from './CardKPI.module.css';

export default function CardKPI({ titulo, valor, subtitulo, icone, variacao, cor = 'principal' }) {
  const corClasses = {
    principal: styles.principal,
    sucesso: styles.sucesso,
    aviso: styles.aviso,
    erro: styles.erro,
    info: styles.info
  };

  return (
    <div className={`${styles.card} ${corClasses[cor]}`}>
      <div className={styles.header}>
        <h3 className={styles.titulo}>{titulo}</h3>
        {icone && <span className={styles.icone}>{icone}</span>}
      </div>
      
      <div className={styles.conteudo}>
        <p className={styles.valor}>{valor}</p>
        {subtitulo && <p className={styles.subtitulo}>{subtitulo}</p>}
      </div>

      {variacao && (
        <div className={`${styles.variacao} ${variacao >= 0 ? styles.positivo : styles.negativo}`}>
          {variacao >= 0 ? '↑' : '↓'} {Math.abs(variacao)}%
        </div>
      )}
    </div>
  );
}
