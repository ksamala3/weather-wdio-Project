// quick compatibility shim for @cucumber/cucumber v7 when loaded by WDIO
// Ensure supportCodeLibraryBuilder has a valid cwd and newId generator before step files load
try {
  const { supportCodeLibraryBuilder } = require('@cucumber/cucumber');

  let _id = 0;
  function newId() {
    _id += 1;
    return _id;
  }

  if (supportCodeLibraryBuilder && typeof supportCodeLibraryBuilder.reset === 'function') {
    supportCodeLibraryBuilder.reset(process.cwd(), newId);
  }
} catch (e) {
  // swallow errors here; WDIO will surface later if necessary
}
