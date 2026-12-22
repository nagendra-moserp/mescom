import { ApiService } from './ApiService'

export class BaseService {
  protected apiService: ApiService
  constructor() {
    this.apiService = new ApiService()
  }
}
