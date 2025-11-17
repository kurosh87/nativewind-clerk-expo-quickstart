import { useUser } from '@clerk/clerk-expo';
import * as ImagePicker from 'expo-image-picker';
import { router, Stack } from 'expo-router';
import * as React from 'react';
import { Alert, Linking, Platform, View } from 'react-native';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/nativewindui/Avatar';
import { Button } from '@/components/nativewindui/Button';
import { Icon } from '@/components/nativewindui/Icon';
import {
  List,
  ListItem,
  ListRenderItemInfo,
  ListSectionHeader,
} from '@/components/nativewindui/List';
import { Text } from '@/components/nativewindui/Text';
import { FileApi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { getPublicUrl, uploadToStorage } from '@/lib/supabase/storage';

const SCREEN_OPTIONS = {
  title: 'Profile',
  headerTransparent: Platform.OS === 'ios',
  headerBlurEffect: 'systemMaterial',
} as const;

export default function Profile() {
  const { user } = useUser();
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(user?.imageUrl ?? null);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);

  React.useEffect(() => {
    setAvatarUrl(user?.imageUrl ?? null);
  }, [user?.imageUrl]);

  const profileData = React.useMemo<DataItem[]>(() => {
    const fullName = user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? 'Nativewind User';
    const handle =
      user?.username ?? user?.primaryEmailAddress?.emailAddress?.split('@')[0] ?? 'nativewind';
    return [
      ...(Platform.OS !== 'ios' ? ['Basic info'] : []),
      {
        id: 'name',
        title: 'Name',
        ...(Platform.OS === 'ios' ? { value: fullName } : { subTitle: fullName }),
        onPress: () => router.push('/profile/name'),
      },
      {
        id: 'username',
        title: 'Username',
        ...(Platform.OS === 'ios' ? { value: `@${handle}` } : { subTitle: `@${handle}` }),
        onPress: () => router.push('/profile/username'),
      },
      ...(Platform.OS !== 'ios' ? ['Stay up to date'] : ['']),
      {
        id: 'notifications',
        title: 'Notifications',
        ...(Platform.OS === 'ios' ? { value: 'Push' } : { subTitle: 'Push' }),
        onPress: () => router.push('/profile/notifications'),
      },
      'Help',
      {
        id: 'support',
        title: 'Support',
        ...(Platform.OS === 'ios' ? { value: 'Discord' } : { subTitle: 'Discord' }),
        onPress: () => Linking.openURL('https://nativewindui.com/discord'),
      },
      {
        id: 'about',
        title: 'About',
        ...(Platform.OS === 'ios' ? { value: 'NativewindUI' } : { subTitle: 'NativewindUI' }),
        onPress: () => Linking.openURL('https://nativewindui.com/'),
      },
    ];
  }, [user]);

  const pickAndUpload = React.useCallback(
    async (mode: 'camera' | 'library') => {
      try {
        const permission =
          mode === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission required', 'Please allow access to continue.');
          return;
        }
        const pickerResult =
          mode === 'camera'
            ? await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.8,
              })
            : await ImagePicker.launchImageLibraryAsync({
                allowsEditing: true,
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.8,
              });
        if (pickerResult.canceled || !pickerResult.assets?.length) {
          return;
        }
        const asset = pickerResult.assets[0];
        if (!asset.uri) {
          Alert.alert('Unable to use selected file');
          return;
        }
        setUploadingPhoto(true);
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const extension =
          asset.fileName?.split('.').pop() ?? asset.uri.split('.').pop()?.split('?')[0] ?? 'jpg';
        const fileName = `${user?.id ?? 'guest'}-${Date.now()}.${extension}`;
        const folder = user?.id ? `profiles/${user.id}` : 'profiles';
        const uploadResult = await uploadToStorage({
          data: blob,
          fileName,
          bucket: 'avatars',
          folder,
          contentType: asset.mimeType ?? 'image/jpeg',
        });
        const storagePath = uploadResult?.path ?? (folder ? `${folder}/${fileName}` : fileName);
        const publicUrl = await getPublicUrl(storagePath, 'avatars');
        setAvatarUrl(publicUrl);
        await FileApi.notifyFileUploaded({
          storagePath,
          originalName: asset.fileName ?? fileName,
        }).catch(() => null);
      } catch (error) {
        Alert.alert(
          'Upload failed',
          error instanceof Error ? error.message : 'Unable to update photo right now.'
        );
      } finally {
        setUploadingPhoto(false);
      }
    },
    [user?.id]
  );

  const handleSelectSource = React.useCallback(() => {
    if (uploadingPhoto) {
      return;
    }
    Alert.alert('Update photo', 'Choose a source to update your profile image.', [
      { text: 'Camera', onPress: () => pickAndUpload('camera') },
      { text: 'Photo library', onPress: () => pickAndUpload('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [pickAndUpload, uploadingPhoto]);

  return (
    <>
      <Stack.Screen options={SCREEN_OPTIONS} />
      <List
        variant="insets"
        data={profileData}
        sectionHeaderAsGap={Platform.OS === 'ios'}
        renderItem={renderItem}
        ListHeaderComponent={
          <ProfileHeader
            avatarUrl={avatarUrl}
            uploading={uploadingPhoto}
            onEditPhoto={handleSelectSource}
            fullName={user?.fullName ?? 'Nativewind User'}
            username={
              user?.username
                ? `@${user.username}`
                : user?.primaryEmailAddress?.emailAddress
                  ? `@${user.primaryEmailAddress.emailAddress.split('@')[0]}`
                  : '@nativewind'
            }
          />
        }
        ListFooterComponent={<ListFooterComponent />}
      />
    </>
  );
}

function renderItem(info: ListRenderItemInfo<DataItem>) {
  return <Item info={info} />;
}

function Item({ info }: { info: ListRenderItemInfo<DataItem> }) {
  if (typeof info.item === 'string') {
    return <ListSectionHeader {...info} />;
  }
  return (
    <ListItem
      titleClassName="text-lg"
      rightView={
        <View className="flex-1 flex-row items-center gap-0.5 px-2">
          {!!info.item.value && <Text className="text-muted-foreground">{info.item.value}</Text>}
          <Icon name="chevron.right" className="text-muted-foreground/80 ios:size-4" />
        </View>
      }
      onPress={info.item.onPress}
      {...info}
    />
  );
}

type ProfileHeaderProps = {
  avatarUrl: string | null;
  uploading: boolean;
  onEditPhoto: () => void;
  fullName: string;
  username: string;
};

function ProfileHeader({
  avatarUrl,
  uploading,
  onEditPhoto,
  fullName,
  username,
}: ProfileHeaderProps) {
  const initials = React.useMemo(() => {
    const parts = fullName.split(' ').filter(Boolean);
    return (
      parts
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'NU'
    );
  }, [fullName]);

  return (
    <View className="ios:pb-8 items-center pb-4  pt-8">
      <Avatar alt={`${fullName}'s Profile`} className="h-24 w-24">
        {avatarUrl ? (
          <AvatarImage source={{ uri: avatarUrl }} className="h-full w-full" />
        ) : (
          <AvatarFallback>
            <Text
              variant="largeTitle"
              className={cn(
                'font-medium text-white dark:text-background',
                Platform.OS === 'ios' && 'dark:text-foreground'
              )}>
              {initials}
            </Text>
          </AvatarFallback>
        )}
      </Avatar>
      <Button
        variant="secondary"
        size={Platform.select({ ios: 'sm', default: 'md' })}
        className="mt-4"
        onPress={onEditPhoto}
        disabled={uploading}>
        <Text>{uploading ? 'Uploading…' : 'Edit photo'}</Text>
      </Button>
      <View className="p-1" />
      <Text variant="title1">{fullName}</Text>
      <Text className="text-muted-foreground">{username}</Text>
    </View>
  );
}

function ListFooterComponent() {
  return (
    <View className="ios:px-0 px-4 pt-8">
      <Button
        size="lg"
        variant={Platform.select({ ios: 'primary', default: 'secondary' })}
        className="border-border bg-card">
        <Text className="text-destructive">Log Out</Text>
      </Button>
    </View>
  );
}

type DataItem =
  | string
  | {
      id: string;
      title: string;
      value?: string;
      subTitle?: string;
      onPress: () => void;
    };
