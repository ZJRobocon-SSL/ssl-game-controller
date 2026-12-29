import type {SubscriptionCallbackMutation} from "pinia";
import {defineStore} from "pinia";
import type {UnwrapRef} from "vue";

export const themes = {
  light: '新版浅色',
  classic: '经典浅色',
  dark: '深色',
} as const

interface UiState {
  matchTeamSettingsExpanded: boolean,
  teamDetailsFoulsExpanded: boolean,
  teamDetailsYellowCardsExpanded: boolean,
  teamDetailsRedCardsExpanded: boolean,
  theme: keyof typeof themes,
  rightDrawerWidth: number,
  leftDrawerWidth: number,
  leftDrawerOpen: boolean,
  rightDrawerOpen: boolean,
  showShortcuts: boolean,
}

export const useUiStateStore = defineStore('uiState', {
  state: (): UiState => {
    const defaultState: UiState = {
      matchTeamSettingsExpanded: false,
      teamDetailsFoulsExpanded: true,
      teamDetailsYellowCardsExpanded: true,
      teamDetailsRedCardsExpanded: true,
      theme: 'light',
      rightDrawerWidth: 400,
      leftDrawerWidth: 300,
      leftDrawerOpen: false,
      rightDrawerOpen: false,
      showShortcuts: false,
    }
    const storedData = localStorage.getItem('ui-state')
    if (storedData) {
      const {darkMode, theme, ...stored} = JSON.parse(storedData) ?? {}
      const selected = Object.hasOwn(themes, theme) ? theme : darkMode === true ? 'dark' : 'light'
      return {...defaultState, ...stored, theme: selected}
    }
    return defaultState
  },
})

export function subscribeToLocalStorage() {
  useUiStateStore().$subscribe((_: SubscriptionCallbackMutation<UiState>, state: UnwrapRef<UiState>) => {
    localStorage.setItem('ui-state', JSON.stringify(state))
  })
}
