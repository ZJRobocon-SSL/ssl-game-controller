<script setup lang="ts">
import {ref} from "vue";
import LocationItem from "@/components/game-events/common/LocationItem.vue";
import NumberItem from "@/components/game-events/common/NumberItem.vue";
import ButtonItem from "@/components/game-events/common/ButtonItem.vue";
import {type GameEvent_BotCrashDrawnJson, type GameEventJson} from "@/proto/state/ssl_gc_game_event_pb";
import {gameEventName} from "@/helpers/texts";

const gameEvent = ref<GameEventJson>({
  type: 'BOT_CRASH_DRAWN',
  botCrashDrawn: {}
})
const details = ref<GameEvent_BotCrashDrawnJson>(gameEvent.value.botCrashDrawn!)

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

    <NumberItem v-model="details.botYellow" label="黄队机器人 ID"/>
    <NumberItem v-model="details.botBlue" label="蓝队机器人 ID"/>
    <NumberItem v-model="details.crashSpeed" label="碰撞速度（m/s）"/>
    <NumberItem v-model="details.speedDiff" label="速度差（m/s）"/>
    <NumberItem v-model="details.crashAngle" label="碰撞角度（rad）"/>
    <LocationItem v-model="details.location"/>

    <ButtonItem label="创建事件" @click="createGameEvent"/>
  </q-list>
</template>
