import { NativeTabs } from 'expo-router/native-tabs';

import { useTema } from '@/hooks/use-tema';

export default function PestanasLayout() {
  const t = useTema();
  return (
    <NativeTabs backgroundColor={t.tarjeta} tintColor={t.acento} labelStyle={{ selected: { color: t.acento } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="estudiar">
        <NativeTabs.Trigger.Label>Estudiar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="examenes">
        <NativeTabs.Trigger.Label>Exámenes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} md="assignment" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="fisicas">
        <NativeTabs.Trigger.Label>Físicas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="stopwatch" md="timer" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="repaso">
        <NativeTabs.Trigger.Label>Repaso</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="arrow.counterclockwise" md="replay" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
