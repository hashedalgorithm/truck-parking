import { zodResolver } from '@hookform/resolvers/zod';
import { TRUCK_TYPES } from '@truck-parking/shared';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';
import { useCreateRequest } from '@/api/queries';
import { Button } from '@/components/ui/Button';
import { DateTimeField } from '@/components/ui/DateTimeField';
import { Drawer } from '@/components/ui/Drawer';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { TRUCK_TYPE_NAMES } from '@/constants/labels';
import { colors, spacing, typography } from '@/constants/theme';
import {
  createRequestSchema,
  NOTE_MAX_LENGTH,
  type CreateRequestOutput,
  type CreateRequestValues,
} from '@/lib/requestSchema';

const TRUCK_OPTIONS = TRUCK_TYPES.map((value) => ({ value, label: TRUCK_TYPE_NAMES[value] }));
const SLOT_MS = 15 * 60_000;
const DEFAULT_STAY_MS = 2 * 60 * 60_000;

function defaultValues(): CreateRequestValues {
  const from = Math.ceil(Date.now() / SLOT_MS) * SLOT_MS;
  return {
    driverName: '',
    licensePlate: '',
    truckType: 'semi',
    requestedFrom: new Date(from).toISOString(),
    requestedUntil: new Date(from + DEFAULT_STAY_MS).toISOString(),
    note: '',
  };
}

interface CreateRequestDrawerProps {
  onClose: () => void;
  onCreated: () => void;
}

export function CreateRequestDrawer({ onClose, onCreated }: CreateRequestDrawerProps) {
  const create = useCreateRequest();
  const { control, handleSubmit } = useForm<CreateRequestValues, unknown, CreateRequestOutput>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: defaultValues(),
  });

  const submit = handleSubmit(({ note, ...values }) =>
    create.mutate({ ...values, ...(note ? { note } : {}) }, { onSuccess: onCreated }),
  );

  return (
    <Drawer
      visible
      title="New request"
      onClose={onClose}
      footer={
        <View style={styles.actions}>
          <Button label="Cancel" variant="secondary" onPress={onClose} style={styles.action} />
          <Button
            label="Create request"
            loading={create.isPending}
            onPress={() => void submit()}
            style={styles.action}
          />
        </View>
      }
    >
      <Controller
        control={control}
        name="driverName"
        render={({ field, fieldState }) => (
          <TextField
            autoCapitalize="words"
            error={fieldState.error?.message}
            label="Driver name"
            maxLength={80}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="licensePlate"
        render={({ field, fieldState }) => (
          <TextField
            autoCapitalize="characters"
            error={fieldState.error?.message}
            label="Licence plate"
            maxLength={10}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="truckType"
        render={({ field, fieldState }) => (
          <Segmented
            error={fieldState.error?.message}
            label="Truck type"
            onChange={field.onChange}
            options={TRUCK_OPTIONS}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="requestedFrom"
        render={({ field, fieldState }) => (
          <DateTimeField
            error={fieldState.error?.message}
            label="Arrival"
            onChange={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="requestedUntil"
        render={({ field, fieldState }) => (
          <DateTimeField
            error={fieldState.error?.message}
            label="Departure"
            onChange={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="note"
        render={({ field, fieldState }) => (
          <TextField
            error={fieldState.error?.message}
            label="Note (optional)"
            maxLength={NOTE_MAX_LENGTH}
            multiline
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      {create.error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {create.error.message}
        </Text>
      )}
    </Drawer>
  );
}

const styles = StyleSheet.create({
  error: { ...typography.label, color: colors.danger },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, minWidth: 0 },
});
