import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { resolveStudentMediaCandidates } from '@/api/approval/pucApprovalApi';
import { PucApprovalStudent } from '@/types/pucApproval';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  StudentDocumentItem,
  StudentDocumentKind,
  buildStudentDocuments,
} from './studentDocuments/buildDocumentItems';
export * from './studentDocuments/buildDocumentItems';

interface StudentDocumentsModalProps {
  visible: boolean;
  student?: PucApprovalStudent | null;
  studentName?: string;
  documents?: StudentDocumentItem[];
  onClose: () => void;
}

const KIND_BADGE: Record<
  StudentDocumentKind,
  { text: string; bg: string; fg: string; icon: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  image: { text: 'IMG', bg: '#EEF2FF', fg: colors.primary, icon: 'image-outline' },
  pdf: { text: 'PDF', bg: '#FEE2E2', fg: '#B91C1C', icon: 'document-text-outline' },
  video: { text: 'VIDEO', bg: '#FEF3C7', fg: '#B45309', icon: 'videocam-outline' },
  link: { text: 'LINK', bg: '#E0F2FE', fg: '#0369A1', icon: 'link-outline' },
};

async function openExternalUrl(url: string) {
  try {
    if (Platform.OS === 'web') {
      await Linking.openURL(url);
      return;
    }
    await WebBrowser.openBrowserAsync(url);
  } catch {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to open', 'Could not open this file or link on your device.');
    }
  }
}

function VideoPreviewModal({
  title,
  urls,
  onClose,
}: {
  title: string;
  urls: string[];
  onClose: () => void;
}) {
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentUrl = urls[attemptIndex] ?? urls[0] ?? '';

  const player = useVideoPlayer(currentUrl, (p) => {
    p.loop = false;
    if (Platform.OS !== 'web') {
      p.play();
    }
  });

  useEffect(() => {
    setStatus('loading');
    setErrorMessage(null);

    const sub = player.addListener('statusChange', ({ status: nextStatus, error }) => {
      if (nextStatus === 'readyToPlay') {
        setStatus('ready');
      } else if (nextStatus === 'error') {
        if (attemptIndex + 1 < urls.length) {
          setAttemptIndex((idx) => idx + 1);
        } else {
          setStatus('error');
          setErrorMessage(error?.message || 'Could not load video.');
        }
      }
    });

    return () => {
      sub.remove();
    };
  }, [player, attemptIndex, urls.length]);

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.previewBackdrop}>
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleRow}>
              <View style={[styles.kindBadge, { backgroundColor: KIND_BADGE.video.bg }]}>
                <Text style={[styles.kindBadgeText, { color: KIND_BADGE.video.fg }]}>VIDEO</Text>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close video">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.videoFrame}>
            {status === 'error' ? (
              <View style={styles.imageErrorBox}>
                <Ionicons name="alert-circle-outline" size={32} color={colors.textSubtitle} />
                <Text style={styles.imageErrorText}>
                  {errorMessage || 'Unable to play this video in-app.'}
                </Text>
                <Text style={styles.errorUrlText} numberOfLines={2}>
                  {currentUrl}
                </Text>
              </View>
            ) : (
              <>
                <VideoView player={player} style={styles.videoView} contentFit="contain" nativeControls />
                {status === 'loading' && (
                  <View style={styles.videoLoadingOverlay} pointerEvents="none">
                    <ActivityIndicator size="large" color={colors.card} />
                  </View>
                )}
              </>
            )}
          </View>

          <View style={styles.previewFooter}>
            <TouchableOpacity
              style={styles.secondaryFooterBtn}
              onPress={() => openExternalUrl(currentUrl)}
              activeOpacity={0.75}
            >
              <Ionicons name="open-outline" size={16} color={colors.primary} />
              <Text style={styles.secondaryFooterBtnText}>Open External</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryFooterBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.primaryFooterBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ImagePreviewModal({
  title,
  urls,
  onClose,
}: {
  title: string;
  urls: string[];
  onClose: () => void;
}) {
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const currentUrl = urls[attemptIndex] ?? urls[0] ?? '';

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.previewBackdrop}>
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleRow}>
              <View style={[styles.kindBadge, { backgroundColor: KIND_BADGE.image.bg }]}>
                <Text style={[styles.kindBadgeText, { color: KIND_BADGE.image.fg }]}>IMG</Text>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close image">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.imageFrame}>
            {loading && !loadFailed && (
              <ActivityIndicator size="large" color={colors.primary} style={styles.imageLoader} />
            )}
            {loadFailed ? (
              <View style={styles.imageErrorBox}>
                <Ionicons name="alert-circle-outline" size={32} color={colors.textSecondary} />
                <Text style={styles.imageErrorText}>Could not render image preview.</Text>
              </View>
            ) : (
              <Image
                source={{ uri: currentUrl }}
                style={styles.previewImage}
                resizeMode="contain"
                onLoadEnd={() => setLoading(false)}
                onError={() => {
                  if (attemptIndex + 1 < urls.length) {
                    setAttemptIndex((idx) => idx + 1);
                  } else {
                    setLoading(false);
                    setLoadFailed(true);
                  }
                }}
              />
            )}
          </View>

          <View style={styles.previewFooter}>
            <TouchableOpacity
              style={styles.secondaryFooterBtn}
              onPress={() => openExternalUrl(currentUrl)}
              activeOpacity={0.75}
            >
              <Ionicons name="open-outline" size={16} color={colors.primary} />
              <Text style={styles.secondaryFooterBtnText}>Open External</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryFooterBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.primaryFooterBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * Displays all 8 student documents/links and opens Image, Video, PDF, or external Link previews on tap.
 */
export default function StudentDocumentsModal({
  visible,
  student,
  studentName,
  documents,
  onClose,
}: StudentDocumentsModalProps) {
  const [preview, setPreview] = useState<{
    title: string;
    kind: 'image' | 'video';
    urls: string[];
  } | null>(null);

  const docs = documents ?? (student ? buildStudentDocuments(student) : null);
  if (!visible || !docs) return null;

  const displayStudentName = studentName ?? student?.StudentName ?? 'Student';
  const uploadedCount = docs.filter((d) => Boolean(d.path)).length;

  const handleOpenDoc = (doc: StudentDocumentItem) => {
    if (doc.kind === 'image' || doc.kind === 'video') {
      const urls = resolveStudentMediaCandidates(doc.path, doc.preferredFolders);
      if (urls.length === 0) {
        Alert.alert('Not Available', `${doc.label} has not been uploaded.`);
        return;
      }
      setPreview({ title: doc.label, kind: doc.kind, urls });
      return;
    }

    const resolved =
      doc.kind === 'link'
        ? doc.path?.trim() || null
        : resolveStudentMediaCandidates(doc.path, doc.preferredFolders)[0] ?? null;

    if (!resolved) {
      Alert.alert('Not Available', `${doc.label} has not been uploaded.`);
      return;
    }

    if (doc.kind === 'link') {
      const linkUrl = /^https?:\/\//i.test(resolved)
        ? resolved
        : resolved.startsWith('/')
          ? `https://testserver.envisage-workflow.in${resolved}`
          : `https://${resolved}`;
      Linking.openURL(linkUrl).catch(() => openExternalUrl(linkUrl));
      return;
    }

    void openExternalUrl(resolved);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.dialog}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <View style={styles.headerIdentity}>
              <Text style={styles.title}>Student Documents</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {displayStudentName} · {uploadedCount}/{docs.length} available
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close documents modal"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
            {docs.map((doc) => {
              const hasFile = Boolean(doc.path);
              const badge = KIND_BADGE[doc.kind];
              const fileLabel = doc.path
                ? doc.path.split('/').pop() || doc.path
                : 'Not uploaded';

              return (
                <TouchableOpacity
                  key={doc.key}
                  style={[styles.docRow, !hasFile && styles.docRowDisabled]}
                  onPress={() => handleOpenDoc(doc)}
                  disabled={!hasFile}
                  activeOpacity={0.75}
                >
                  <View style={[styles.kindBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.kindBadgeText, { color: badge.fg }]}>{badge.text}</Text>
                  </View>

                  <View style={styles.docTextCol}>
                    <Text style={styles.docLabel} numberOfLines={1}>
                      {doc.label}
                    </Text>
                    <Text style={styles.docPath} numberOfLines={1}>
                      {fileLabel}
                    </Text>
                  </View>

                  {hasFile ? (
                    <View style={styles.viewPill}>
                      <Text style={styles.viewPillText}>View</Text>
                      <Ionicons name="chevron-forward" size={14} color={colors.primary} />
                    </View>
                  ) : (
                    <Text style={styles.missingText}>Missing</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>

      {preview?.kind === 'image' && (
        <ImagePreviewModal
          title={preview.title}
          urls={preview.urls}
          onClose={() => setPreview(null)}
        />
      )}

      {preview?.kind === 'video' && (
        <VideoPreviewModal
          title={preview.title}
          urls={preview.urls}
          onClose={() => setPreview(null)}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  dialog: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...(platform.elevation.card as any),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerIdentity: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listScroll: {
    maxHeight: 480,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  docRowDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.6,
  },
  kindBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    minWidth: 50,
    alignItems: 'center',
  },
  kindBadgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  docTextCol: {
    flex: 1,
    minWidth: 0,
  },
  docLabel: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  docPath: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  viewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewPillText: {
    fontSize: platform.normalize.fontSize.small,
    fontWeight: '600',
    color: colors.primary,
  },
  missingText: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSubtitle,
    fontWeight: '500',
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  previewCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  previewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  previewTitle: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  imageFrame: {
    height: 320,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageLoader: {
    position: 'absolute',
    zIndex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageErrorBox: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
  },
  imageErrorText: {
    color: colors.textSubtitle,
    fontSize: platform.normalize.fontSize.caption,
    textAlign: 'center',
  },
  errorUrlText: {
    color: colors.textSubtitle,
    fontSize: typography.micro,
    textAlign: 'center',
    opacity: 0.8,
  },
  videoFrame: {
    height: 280,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  videoLoadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  previewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  secondaryFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: '#EEF2FF',
  },
  secondaryFooterBtnText: {
    color: colors.primary,
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
  },
  primaryFooterBtn: {
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryFooterBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
  },
}));

