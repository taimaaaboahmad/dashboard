class Store {
  constructor() {
    this.API_URL = "http://localhost:8000/api";
    this.IMAGE_URL = "http://localhost:8000";
  }
}
const store = new Store();
export default { store };
