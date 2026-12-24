// Which page is showing, and whether the opening loader is still up.
export const app = {
  current: 'portfolio',
  booting: !!document.querySelector('#loader'),
}
