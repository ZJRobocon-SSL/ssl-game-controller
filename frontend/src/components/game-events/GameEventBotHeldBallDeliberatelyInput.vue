<script setup lang="ts">
import {ref} from "vue";
import TeamItem from "@/components/game-events/common/TeamItem.vue";
import LocationItem from "@/components/game-events/common/LocationItem.vue";
import NumberItem from "@/components/game-events/common/NumberItem.vue";
import ButtonItem from "@/components/game-events/common/ButtonItem.vue";
import {type GameEvent_BotHeldBallDeliberatelyJson, type GameEventJson} from "@/proto/state/ssl_gc_game_event_pb";
import {gameEventName} from "@/helpers/texts";

const gameEvent = ref<GameEventJson>({
  type: 'BOT_HELD_BALL_DELIBERATELY',
  botHeldBallDeliberately: {
    byTeam: 'YELLOW',
  }
})
const details = ref<GameEvent_BotHeldBallDeliberatelyJson>(gameEvent.value.botHeldBallDeliberately!)

const emit = defineEmits(['create-game-event'])
const createGameEvent = () => {
  emit('create-game-event', gameEvent.value)
}
</script>

<template>
  <q-list bordered>
    <q-item-label header>
      <div>{{ gameEventName(gameEvent.type) }}</div>
      <div class="text-caption text-grey-7">{{ gameEvent.type }}</div>
    </q-item-label>

    <TeamItem v-model="details.byTeam" label="队伍"/>
    <NumberItem v-model="details.byBot" label="机器人 ID"/>
    <LocationItem v-model="details.location"/>
    <NumberItem v-model="details.duration" label="持续时间（s）"/>

    <ButtonItem label="创建事件" @click="createGameEvent"/>
  </q-list>
</template>
