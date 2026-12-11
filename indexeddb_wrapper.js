// indexedDB Access

class indexedDbWrapper {
  constructor(db_name, version) {
    this.db_name= db_name;
    this.version = version;
    this.table_name = "internal_data";
    this.db = null;

    this.idbReq = null;
  }

  /**
   * @summary Open
   */
  async open() {
    this.idbReq = indexedDB.open(this.db_name, this.version);

    // DBの新規作成時、またはバージョン変更時に実行
    this.idbReq.onupgradeneeded = this.onupgradeneeded.bind(this);

    return new Promise((resolve, reject) => {
      //3-1.DBオープン失敗時の処理
      this.idbReq.onerror = function (event) {
        console.log("(Indexed DB)open error.");
        reject(false);
      };

      //3-2.DBオープン成功時の処理 
      this.resolve = resolve;
      this.idbReq.onsuccess = this.onsuccess.bind(this);
    });
  }

  /**
   * @summary Open First Callback
   */
  onupgradeneeded(event) {
    var db = event.target.result;
    let store = db.createObjectStore(this.table_name, { keyPath: "id" });
    console.log("(Indexed DB)createObjectStore SUCCESS!.", this.table_name);
    // store.add({ id: "1", text: "" });
  }

  /**
   * @summary Open Success Callback
   */
  onsuccess(event) {
    console.log("(Indexed DB)open SUCCESS!.");
    this.db = event.target.result;
    this.resolve(true);
  }

  /**
   * @summary Get Value
   */
  async get(key) {
    return new Promise((resolve, reject) => {
      var transaction = this.db.transaction([this.table_name], "readonly");
      var store = transaction.objectStore(this.table_name);
      let req = store.get(key);
      req.onsuccess = () => {
        resolve(req.result.text);
      };

      req.onerror = () => {
        console.error("(Indexed DB)get onerror:", req.error);
        reject();
      };
    });
  }

  /**
   * @summary Add/Update Value
   */
  async add(key, val) {
    return new Promise((resolve, reject) => {
      let transaction = this.db.transaction([this.table_name], "readwrite");
      let store = transaction.objectStore(this.table_name);
      let req = store.put({id: key, text: val});

      req.onsuccess = (event) => {
        console.log("(Indexed DB)put SUCCESS!.");
        resolve(true);
      };

      req.onerror = (event) => {
        console.log("(Indexed DB)put error.");
        reject(false);
      };
    });
  }
}