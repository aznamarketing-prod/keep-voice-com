import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { PriorityPage } from '../components/PriorityPage';
import { useStudioContext } from '../components/SiteLayout';
import { StudioView } from '../components/StudioView';
import { pageHead } from '../seo/pageHead';

export const Route = createFileRoute('/de_/hintergrundgeraeusche-entfernen')({
  head: () => pageHead('de-noise'),
  component: Page,
});

function Page() {
  const controls = useStudioContext();
  const [studioActive, setStudioActive] = useState(false);

  return (
    <PriorityPage
      pageId="de-noise"
      onNavigate={controls.onNavigate}
      onOpenDesktopApp={controls.onOpenDesktopApp}
      onPrimaryStudioAction={() => controls.fileInputRef.current?.click()}
      embeddedStudioExpanded={studioActive}
      embeddedStudio={
        <StudioView
          fileInputRef={controls.fileInputRef}
          cachedModels={controls.cachedModels}
          onModelsChanged={controls.onModelsChanged}
          outputFolderHandle={controls.outputFolderHandle}
          outputFolderName={controls.outputFolderName}
          autoExportEnabled={controls.autoExportEnabled}
          folderPickerNotice={controls.folderPickerNotice}
          isOnline={controls.isOnline}
          onPickOutputFolder={controls.onPickOutputFolder}
          onClearOutputFolder={controls.onClearOutputFolder}
          onToggleAutoExport={controls.onToggleAutoExport}
          onOpenDesktopPro={controls.onOpenDesktopApp}
          onNavigate={controls.onNavigate}
          initialPreset="noise"
          embeddedWorkspaceOnly
          onFileActiveChange={setStudioActive}
        />
      }
    />
  );
}
