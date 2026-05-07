import { useNotificacaoContext } from '../../contextos/NotificacaoContext';
import styles from './NotificacaoContainer.module.css';

export default function NotificacaoContainer() {
  const { notificacoes, removerNotificacao } = useNotificacaoContext();

  return (
    <div className={styles.container}>
      {notificacoes.map(notif => (
        <div
          key={notif.id}
          className={`${styles.notificacao} ${styles[`tipo-${notif.tipo}`]}`}
        >
          <div className={styles.conteudo}>
            <p>{notif.mensagem}</p>
          </div>
          <button
            className={styles.fechar}
            onClick={() => removerNotificacao(notif.id)}
            aria-label="Fechar notificação"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
