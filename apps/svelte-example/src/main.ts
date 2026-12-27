import { mount } from 'svelte'
import 'blaze-slider/dist/blaze.css'
import '../../style.css'
import App from './App.svelte'

mount(App, { target: document.querySelector('#app')! })
