import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/nativewindui/Button';
import { Icon } from '@/components/nativewindui/Icon';
import { Text } from '@/components/nativewindui/Text';
import { FileApi } from '@/lib/api';
import { getPublicUrl, uploadToStorage } from '@/lib/supabase/storage';

export default function CaptureScreen() {
  const insets = useSafeAreaInsets();
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text>Requesting camera access…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background px-6">
        <Icon name="camera.fill" size={42} className="text-muted-foreground" />
        <Text className="text-center text-muted-foreground">
          Camera access is required. Please update permissions or tap below to grant access.
        </Text>
        <Button onPress={requestPermission}>
          <Text>Grant access</Text>
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView style={{ flex: 1 }} facing={facing} active animateShutter enableTorch={false} />
      <View
        style={{ paddingBottom: insets.bottom + 24 }}
        className="absolute bottom-0 left-0 right-0 items-center bg-gradient-to-t from-black/70 to-transparent px-6 pt-10">
        <View className="w-full flex-row items-center justify-between">
          <Button
            variant="secondary"
            size="icon"
            className="h-12 w-12 rounded-full bg-white/20"
            disabled={uploadingFile}
            onPress={pickDocument}>
            <Icon name="folder" className="text-white" />
          </Button>
          <Pressable
            className="h-16 w-16 items-center justify-center rounded-full border-4 border-white"
            onPress={() => {
              // placeholder for capture action
            }}>
            <View className="h-12 w-12 rounded-full bg-white" />
          </Pressable>
          <Button
            variant="secondary"
            size="icon"
            className="h-12 w-12 rounded-full bg-white/20"
            onPress={() => {
              setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
            }}>
            <Icon
              name={facing === 'back' ? 'camera.rotate' : 'person.crop.circle'}
              className="text-white"
            />
          </Button>
        </View>
        {statusMessage && (
          <View className="pt-4">
            <Text className="text-xs text-white opacity-80">{statusMessage}</Text>
          </View>
        )}
      </View>
    </View>
  );

  async function pickDocument() {
    try {
      setUploadingFile(true);
      setStatusMessage('Picking a document…');
      const result = await DocumentPicker.getDocumentAsync({
        multiple: false,
        copyToCacheDirectory: true,
        type: '*/*',
      });
      if (result.canceled || !result.assets?.length) {
        setStatusMessage(null);
        return;
      }
      const asset = result.assets[0];
      if (!asset.uri) {
        throw new Error('No file URI returned.');
      }
      const response = await fetch(asset.uri);
      const arrayBuffer = await response.arrayBuffer();
      const extension =
        asset.name?.split('.').pop() ?? asset.uri.split('.').pop()?.split('?')[0] ?? 'dat';
      const fileName = `${Date.now()}.${extension}`;
      const folder = 'capture-uploads';
      setStatusMessage('Uploading to Supabase…');
      const uploadResult = await uploadToStorage({
        bucket: 'documents',
        data: arrayBuffer,
        fileName,
        folder,
        contentType: asset.mimeType ?? 'application/octet-stream',
      });
      const storagePath = uploadResult?.path ?? `${folder}/${fileName}`;
      const publicUrl = await getPublicUrl(storagePath, 'documents');
      await FileApi.notifyFileUploaded({
        storagePath,
        originalName: asset.name ?? fileName,
      }).catch(() => null);
      setStatusMessage(`Uploaded: ${publicUrl}`);
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? `Upload failed: ${error.message}` : 'Upload failed.'
      );
      Alert.alert('Upload failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setUploadingFile(false);
    }
  }
}
