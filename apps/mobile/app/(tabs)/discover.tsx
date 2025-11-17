import { useEffect, useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/nativewindui/Button';
import { Text } from '@/components/nativewindui/Text';
import { supabase } from '@/lib/supabase/client';
import { useColorScheme } from '@/lib/useColorScheme';

const RESOURCES = [
  {
    title: 'Nativewind UI',
    description: 'Browse headline-ready UI patterns for React Native + Tailwind.',
    href: 'https://nativewindui.com',
  },
  {
    title: 'Clerk Expo docs',
    description: 'Deep dive into the Expo SDK usage patterns and custom auth flows.',
    href: 'https://clerk.com/docs/reference/expo/overview',
  },
  {
    title: 'Expo Router guide',
    description: 'Learn more about stacking route groups, tabs, and modals.',
    href: 'https://expo.dev/router',
  },
] as const;

type Todo = {
  id: number;
  title: string;
  completed?: boolean;
};

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data, error: supabaseError } = await supabase.from('todos').select();
        if (supabaseError) {
          throw supabaseError;
        }
        if (isMounted) {
          setTodos((data as Todo[]) ?? []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unable to load todos');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + 24,
          paddingTop: 48,
        }}
        contentInsetAdjustmentBehavior="automatic">
        <View className="gap-4">
          <TodoCard todos={todos} loading={loading} error={error} />
          {RESOURCES.map((item) => (
            <ResourceCard key={item.title} resource={item} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function TodoCard({
  todos,
  loading,
  error,
}: {
  todos: Todo[];
  loading: boolean;
  error: string | null;
}) {
  return (
    <View className="bg-card/70 mx-6 gap-3 rounded-3xl border border-border p-5 shadow-sm shadow-black/10 dark:shadow-none">
      <Text className="text-xl font-semibold">Todos (Supabase)</Text>
      {loading && <Text className="text-muted-foreground">Loading…</Text>}
      {error && <Text className="text-destructive">{error}</Text>}
      {!loading && !error && todos.length === 0 && (
        <Text className="text-muted-foreground">No todos in Supabase yet.</Text>
      )}
      {!loading && !error && todos.length > 0 && (
        <View className="gap-2">
          {todos.map((todo) => (
            <View
              key={todo.id}
              className="border-border/60 flex-row items-center justify-between rounded-2xl border px-4 py-3">
              <Text className="text-base">{todo.title}</Text>
              <Text variant="caption2" className="text-muted-foreground">
                {todo.completed ? 'Done' : 'Pending'}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function ResourceCard({
  resource,
}: {
  resource: {
    title: string;
    description: string;
    href: string;
  };
}) {
  const { colors } = useColorScheme();
  return (
    <View className="bg-card/70 mx-6 gap-3 rounded-3xl border border-border p-5 shadow-sm shadow-black/10 dark:shadow-none">
      <Text className="text-xl font-semibold">{resource.title}</Text>
      <Text className="text-sm text-muted-foreground">{resource.description}</Text>
      <Button
        variant="secondary"
        className="self-start"
        onPress={() => {
          Linking.openURL(resource.href).catch(() => {});
        }}>
        <Text>Open</Text>
      </Button>
      <View className="flex-row items-center gap-2 pt-1">
        <View
          className="h-1 w-1 rounded-full"
          style={{ backgroundColor: colors.mutedForeground }}
        />
        <Text variant="caption2" className="text-muted-foreground">
          {resource.href}
        </Text>
      </View>
    </View>
  );
}
