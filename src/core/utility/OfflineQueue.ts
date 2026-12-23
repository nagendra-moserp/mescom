import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const OFFLINE_QUEUE_KEY = 'partb_offline_powerman_queue_v1';

export interface OfflinePowermanAction {
  id: string;
  client_action_id: string;
  staff_mobileno: string;
  ccccomplaintid: string;
  action: 'ACCEPT' | 'START' | 'CHECKIN';
  latitude?: number;
  longitude?: number;
  client_timestamp: string;
  remarks?: string;
  photo_base64?: string;
}

export async function enqueueOfflineAction(
  item: Omit<OfflinePowermanAction, 'id' | 'client_timestamp' | 'client_action_id'>,
): Promise<OfflinePowermanAction[]> {
  const existing = await getOfflineQueue();
  const actionId = `${item.ccccomplaintid}_${item.action}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  const entry: OfflinePowermanAction = {
    ...item,
    id: actionId,
    client_action_id: actionId,
    client_timestamp: new Date().toISOString(),
  };
  const updated = [...existing, entry];
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  return updated;
}

export async function getOfflineQueue(): Promise<OfflinePowermanAction[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function flushOfflineQueue(
  sender: (item: OfflinePowermanAction) => Promise<any>,
): Promise<{synced: number; remaining: number}> {
  const net = await NetInfo.fetch();
  if (!net.isConnected) {
    const cur = await getOfflineQueue();
    return {synced: 0, remaining: cur.length};
  }
  const queue = await getOfflineQueue();
  if (!queue.length) {
    return {synced: 0, remaining: 0};
  }
  const remaining: OfflinePowermanAction[] = [];
  let synced = 0;
  for (const item of queue) {
    try {
      const res = await sender(item);
      if (res && !res.error) {
        synced++;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
  return {synced, remaining: remaining.length};
}
