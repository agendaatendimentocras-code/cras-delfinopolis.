/**
 * CRAS Delfinópolis V2 — Chat Notifications
 * 
 * Notificações que funcionam com o sistema em segundo plano / minimizado.
 * Usa Browser Notification API (new Notification()) para mensagens desktop,
 * title flash para indicação visual na aba, e visibilitychange para reset.
 * 
 * O Supabase Realtime WebSocket continua ativo mesmo com a aba em background,
 * então os callbacks INSERT continuam disparando — esse é o gatilho.
 */

const ORIGINAL_TITLE = 'CRAS Delfinópolis';
const FLASH_TITLES = ['💬 Nova mensagem', 'CRAS Delfinópolis'];
const FLASH_INTERVAL_MS = 1500;

let flashTimer: ReturnType<typeof setInterval> | null = null;
let flashIndex = 0;
let unreadSinceHidden = 0;

/** Verifica se o navegador suporta Notification API */
export function isNotificationSupported(): boolean {
  return 'Notification' in window;
}

/** Retorna a permissão atual de notificação */
export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

/**
 * Solicita permissão para notificações do navegador.
 * Deve ser chamado a partir de um gesto do usuário (click).
 * Retorna true se a permissão foi concedida.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  const result = await Notification.requestPermission();
  return result === 'granted';
}

/**
 * Mostra notificação desktop para nova mensagem de chat.
 * Só mostra se a aba NÃO está visível (document.hidden) ou se a janela
 * não está em foco — evita notificações duplicadas enquanto o usuário
 * já está lendo o chat.
 */
export function showChatNotification(
  senderName: string,
  messageText: string,
  options?: {
    onClick?: () => void;
  }
): void {
  const isTabVisible = !document.hidden;
  const isWindowFocused = document.hasFocus();

  // Se a aba está visível E a janela tem foco, não mostra notificação desktop
  if (isTabVisible && isWindowFocused) return;

  // Title flash sempre (indica que algo mudou)
  startTitleFlash();

  // Notificação desktop se permitido
  if (isNotificationSupported() && Notification.permission === 'granted') {
    try {
      const notification = new Notification(`💬 ${senderName}`, {
        body: messageText.length > 100 ? messageText.slice(0, 100) + '…' : messageText,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: 'cras-chat-message', // substitui notificação anterior
        requireInteraction: false,
        silent: false,
      });

      notification.onclick = () => {
        notification.close();
        // Trazer a janela para frente
        window.focus();
        // Reset title flash
        stopTitleFlash();
        // Callback personalizado (navegar para /chat)
        options?.onClick?.();
      };

      // Auto-close após 8 segundos
      setTimeout(() => {
        notification.close();
      }, 8000);
    } catch (err) {
      console.warn('[CRAS Notifications] Erro ao criar Notification:', err);
    }
  }
}

/**
 * Inicia o flash do título da aba (alternância entre mensagens).
 * Usado como indicação visual quando não há permissão de Notification API
 * ou como reforço visual adicional.
 */
export function startTitleFlash(): void {
  if (flashTimer) return; // já está rodando
  unreadSinceHidden++;
  flashIndex = 0;
  flashTimer = setInterval(() => {
    document.title = FLASH_TITLES[flashIndex % FLASH_TITLES.length];
    flashIndex++;
  }, FLASH_INTERVAL_MS);
}

/**
 * Para o flash do título e restaura o título original.
 * Deve ser chamado quando o usuário volta para a aba (visibilitychange).
 */
export function stopTitleFlash(): void {
  if (flashTimer) {
    clearInterval(flashTimer);
    flashTimer = null;
  }
  document.title = ORIGINAL_TITLE;
  unreadSinceHidden = 0;
  flashIndex = 0;
}

/**
 * Retorna quantas mensagens não lidas chegaram desde que a aba ficou hidden.
 * Útil para mostrar badge count.
 */
export function getUnreadSinceHidden(): number {
  return unreadSinceHidden;
}

/**
 * Reseta o contador de mensagens não lidas desde que a aba ficou hidden.
 */
export function resetUnreadSinceHidden(): void {
  unreadSinceHidden = 0;
}

/**
 * Registra listener de visibilitychange para parar o title flash
 * quando o usuário volta para a aba.
 * Retorna função de cleanup.
 */
export function setupVisibilityHandler(onReturnToTab?: () => void): () => void {
  const handler = () => {
    if (document.visibilityState === 'visible') {
      stopTitleFlash();
      // Callback para recarregar dados, marcar como lido, etc.
      onReturnToTab?.();
    }
  };

  document.addEventListener('visibilitychange', handler);
  return () => document.removeEventListener('visibilitychange', handler);
}

/**
 * Conta mensagens não lidas do chat público no Supabase.
 * Retorna o número de mensagens onde lido=false e remetente_id != currentUserId.
 */
export async function fetchUnreadChatCount(currentUserId: string): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('chat_mensagens')
      .select('*', { count: 'exact', head: true })
      .is('destinatario_id', null) // canal público
      .eq('lido', false)
      .neq('remetente_id', currentUserId);

    if (error) {
      console.warn('[CRAS Notifications] Erro ao contar não lidas:', error);
      return 0;
    }
    return count ?? 0;
  } catch {
    return 0;
  }
}

// Import supabase client lazily to avoid circular deps at module level
import { supabase } from './supabase';
