import { apiClient } from './client'

/** POST /subscriptions/c/:channelId (Auth) */
export async function toggleSubscription(channelId) {
  const res = await apiClient.post(`/subscriptions/c/${channelId}`)
  return res.data
}

/** GET /subscriptions/c/:channelId (Auth, own channel only, cursor paginated) */
export async function getChannelSubscribers(channelId, params = {}) {
  const res = await apiClient.get(`/subscriptions/c/${channelId}`, { params })
  return res.data
}

/** GET /subscriptions/u/:subscriberId (Auth, own user only, cursor paginated) */
export async function getSubscribedChannels(subscriberId, params = {}) {
  const res = await apiClient.get(`/subscriptions/u/${subscriberId}`, { params })
  return res.data
}
