const getName = (name) => {
  const pageName = String(name)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase();

  return document.body.classList.contains(`page-${pageName}`);
};

class Index {

  constructor() {
    if (getName('Index')) {
      this.index();
    }
  }

  index() {
    console.log('Index');
    console.log('nya');
  }

}

new Index();
