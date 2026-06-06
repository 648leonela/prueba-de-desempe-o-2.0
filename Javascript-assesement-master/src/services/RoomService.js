import { ApiClient } from '../core/ApiClient.js'
import { Room } from '../models/Room.js'

export class RoomService extends ApiClient {
  async getAll() {
    const data = await this.get('/rooms')
    return data.map(Room.fromApi)
  }

  async getById(id) {
    const data = await this.get(`/rooms/${id}`)
    return Room.fromApi(data)
  }

  async create(roomData) {
    const data = await this.post('/rooms', roomData)
    return Room.fromApi(data)
  }

  async update(id, roomData) {
    const data = await this.put(`/rooms/${id}`, { id, ...roomData })
    return Room.fromApi(data)
  }

  async remove(id) {
    return super.delete(`/rooms/${id}`)
  }
}
