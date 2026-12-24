import { $ } from '../../lib/dom.js'

$("#skip").addEventListener("click", e => { e.preventDefault(); $("#main").focus(); });
