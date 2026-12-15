import { StoryLessonView } from '@/components/shared/StoryLessonView';
import type { DeepTopicGuide } from '@/content/types';
import { resolveStoryLesson } from '@/lib/content/guide-to-story';
import type { LabKind, SpecOrigin } from '@/types/curriculum';
import type { ResolvedRelatedTopic } from '@/types/nav';

interface TopicGuideSectionProps {
  topicId?: string;
  guide: DeepTopicGuide;
  relatedTopics: ResolvedRelatedTopic[];
  prerequisiteTopics?: ResolvedRelatedTopic[];
  previousTopic?: { title: string; href: string } | null;
  nextTopic?: { title: string; href: string } | null;
  defaultPresetId?: string;
  topicTitle?: string;
  technology?: 'javascript' | 'react' | 'nextjs';
  specOrigin?: SpecOrigin;
  hasLab?: boolean;
  labKind?: LabKind | null;
}

export function TopicGuideSection({
  topicId = '',
  guide,
  prerequisiteTopics,
  previousTopic,
  nextTopic,
  defaultPresetId,
  topicTitle = 'JavaScript Concept',
  labKind = null,
}: TopicGuideSectionProps) {
  const story = resolveStoryLesson(guide, labKind);
  return (
    <StoryLessonView
      topicId={topicId}
      topicTitle={topicTitle}
      story={story}
      guide={guide}
      defaultPresetId={defaultPresetId}
      prerequisiteTopics={prerequisiteTopics}
      previousTopic={previousTopic}
      nextTopic={nextTopic}
    />
  );
}
