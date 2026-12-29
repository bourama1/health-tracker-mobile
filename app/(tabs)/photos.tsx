import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Button,
  TextInput,
  Chip,
  IconButton,
  ActivityIndicator,
  Portal,
  Dialog,
  FAB,
  Text,
  Divider,
  useTheme,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import api from '@/src/services/api';
import { toDateStr } from '@/src/utils/date';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function PhotosScreen() {
  const theme = useTheme();
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate1, setSelectedDate1] = useState('');
  const [selectedDate2, setSelectedDate2] = useState('');
  const [photos1, setPhotos1] = useState<any>(null);
  const [photos2, setPhotos2] = useState<any>(null);
  const [uploadDate, setUploadDate] = useState(toDateStr(new Date()));
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState<any>({
    front: null,
    side: null,
    back: null,
  });

  const fetchDates = useCallback(async () => {
    try {
      const response = await api.get('/photos/dates');
      setDates(response.data.map((d: any) => d.date));
    } catch (error) {
      console.error('Error fetching dates:', error);
    }
  }, []);

  const fetchPhotos = useCallback(async (date: string, setPhotos: any) => {
    if (!date) {
      setPhotos(null);
      return;
    }
    setLoading(true);
    try {
      const response = await api.get(`/photos/${date}`);
      setPhotos(response.data);
    } catch (error) {
      console.error('Error fetching photos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDates();
  }, [fetchDates]);

  useEffect(() => {
    fetchPhotos(selectedDate1, setPhotos1);
  }, [selectedDate1, fetchPhotos]);

  useEffect(() => {
    fetchPhotos(selectedDate2, setPhotos2);
  }, [selectedDate2, fetchPhotos]);

  const pickImage = async (target: string) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setSelectedFiles((prev: any) => ({
        ...prev,
        [target]: result.assets[0],
      }));
    }
  };

  const handleUpload = async () => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append('date', uploadDate);

    ['front', 'side', 'back'].forEach((side) => {
      if (selectedFiles[side]) {
        const file = selectedFiles[side];
        const uriParts = file.uri.split('.');
        const fileType = uriParts[uriParts.length - 1];

        formData.append(side, {
          uri: file.uri,
          name: `${side}.${fileType}`,
          type: `image/${fileType}`,
        } as any);
      }
    });

    try {
      await api.post('/photos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Photos uploaded successfully');
      fetchDates();
      setVisible(false);
      setSelectedFiles({ front: null, side: null, back: null });
    } catch (error) {
      console.error('Upload failed:', error);
      Alert.alert('Error', 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const ImageBox = ({
    path,
    side,
    label,
  }: {
    path?: string;
    side: string;
    label: string;
  }) => (
    <View style={styles.imageBox}>
      <Text
        style={[styles.imageLabel, { color: theme.colors.onSurfaceVariant }]}
      >
        {label}
      </Text>
      {path ? (
        <Image
          source={{ uri: path }}
          style={[
            styles.image,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
          resizeMode="contain"
        />
      ) : (
        <View
          style={[
            styles.placeholderBox,
            {
              backgroundColor: theme.colors.surfaceVariant,
              borderColor: theme.colors.outline,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="image-off-outline"
            size={32}
            color={theme.colors.outline}
          />
          <Text style={{ fontSize: 10, color: theme.colors.outline }}>
            No Image
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView style={styles.container}>
        <Title style={[styles.mainTitle, { color: theme.colors.onBackground }]}>
          Progress Photos
        </Title>

        <View style={styles.selectorContainer}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text
              style={[
                styles.selectLabel,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Date 1
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {dates.map((d) => (
                <Chip
                  key={d}
                  selected={selectedDate1 === d}
                  onPress={() => setSelectedDate1(d)}
                  style={[
                    styles.dateChip,
                    { backgroundColor: theme.colors.surface },
                  ]}
                  compact
                >
                  {d}
                </Chip>
              ))}
            </ScrollView>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.selectLabel,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Date 2 (Compare)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Chip
                selected={selectedDate2 === ''}
                onPress={() => setSelectedDate2('')}
                style={[
                  styles.dateChip,
                  { backgroundColor: theme.colors.surface },
                ]}
                compact
              >
                None
              </Chip>
              {dates.map((d) => (
                <Chip
                  key={d}
                  selected={selectedDate2 === d}
                  onPress={() => setSelectedDate2(d)}
                  style={[
                    styles.dateChip,
                    { backgroundColor: theme.colors.surface },
                  ]}
                  disabled={selectedDate1 === d}
                  compact
                >
                  {d}
                </Chip>
              ))}
            </ScrollView>
          </View>
        </View>

        <Divider style={{ marginVertical: 16 }} />

        {loading ? (
          <ActivityIndicator style={{ marginTop: 50 }} />
        ) : !selectedDate1 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="image-multiple-outline"
              size={64}
              color={theme.colors.outline}
            />
            <Text style={[styles.emptyText, { color: theme.colors.outline }]}>
              Select a date to view photos
            </Text>
          </View>
        ) : (
          <View>
            <View style={styles.photoGrid}>
              {['front', 'side', 'back'].map((side) => (
                <View
                  key={side}
                  style={
                    selectedDate2 ? styles.comparisonRow : styles.singleRow
                  }
                >
                  <ImageBox
                    path={photos1?.[`${side}_path`]}
                    side={side}
                    label={`${side.toUpperCase()} (${selectedDate1})`}
                  />
                  {selectedDate2 && (
                    <ImageBox
                      path={photos2?.[`${side}_path`]}
                      side={side}
                      label={`${side.toUpperCase()} (${selectedDate2})`}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <Portal>
        <Dialog
          visible={visible}
          onDismiss={() => setVisible(false)}
          style={[styles.dialog, { backgroundColor: theme.colors.surface }]}
        >
          <Dialog.Title>Upload Photos</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Date"
              value={uploadDate}
              onChangeText={setUploadDate}
              mode="outlined"
              style={{ marginBottom: 16 }}
            />
            <View style={styles.uploadRow}>
              {['front', 'side', 'back'].map((side) => (
                <TouchableOpacity
                  key={side}
                  onPress={() => pickImage(side)}
                  style={styles.uploadBox}
                >
                  {selectedFiles[side] ? (
                    <Image
                      source={{ uri: selectedFiles[side].uri }}
                      style={styles.uploadPreview}
                    />
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <MaterialCommunityIcons
                        name="camera-plus-outline"
                        size={24}
                        color="#666"
                      />
                      <Text style={{ fontSize: 10 }}>{side}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Cancel</Button>
            <Button
              mode="contained"
              onPress={handleUpload}
              loading={isUploading}
              disabled={
                isUploading ||
                (!selectedFiles.front &&
                  !selectedFiles.side &&
                  !selectedFiles.back)
              }
            >
              Upload
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <FAB
        style={styles.fab}
        icon="camera"
        label="Upload"
        onPress={() => setVisible(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  selectorContainer: {
    flexDirection: 'row',
  },
  selectLabel: {
    fontSize: 12,
    marginBottom: 4,
    fontWeight: 'bold',
  },
  dateChip: {
    marginRight: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyText: {
    marginTop: 12,
  },
  photoGrid: {
    flexDirection: 'column',
  },
  singleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  imageBox: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  imageLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: 8,
  },
  placeholderBox: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  dialog: {
    borderRadius: 12,
  },
  uploadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  uploadBox: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  uploadPreview: {
    width: '100%',
    height: '100%',
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
});
