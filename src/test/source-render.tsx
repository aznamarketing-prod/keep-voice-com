import { renderToString } from 'react-dom/server';
import { StudioView } from '../components/StudioView';
import { ExtensionPage } from '../components/ExtensionPage';
import { SupportPage } from '../components/SupportPage';
import { PriorityPage } from '../components/PriorityPage';
import { UseCasePage } from '../components/UseCasePage';
import { LegalPage } from '../components/LegalPage';
import { isLegalPageId, isPriorityPageId, type AppRouteId } from '../content/useCases';
import { getRouteSeoMeta, renderSeoHeadTags, SITE_ORIGIN } from '../seo/routeSeo';

export function renderRouteToHtml(route: AppRouteId, origin = SITE_ORIGIN) {
  const meta = getRouteSeoMeta(route, origin);
  const noop = () => {};
  const html =
    route === 'studio'
      ? renderToString(
          <StudioView
            fileInputRef={{ current: null }}
            cachedModels={[]}
            onModelsChanged={async () => {}}
            outputFolderHandle={null}
            outputFolderName={null}
            autoExportEnabled={true}
            folderPickerNotice={null}
            isOnline={true}
            onPickOutputFolder={async () => {}}
            onClearOutputFolder={noop}
            onToggleAutoExport={noop}
          />
        )
      : route === 'extension'
        ? renderToString(<ExtensionPage locale="en" onNavigate={noop} />)
        : route === 'support'
          ? renderToString(<SupportPage onNavigate={noop} onOpenDesktopApp={noop} />)
        : renderToString(
            isPriorityPageId(route) ? (
              <PriorityPage pageId={route} onNavigate={noop} onOpenDesktopApp={noop} />
            ) : isLegalPageId(route) ? (
              <LegalPage pageId={route} onNavigate={noop} />
            ) : (
              <UseCasePage useCaseId={route} onNavigate={noop} onOpenDesktopApp={noop} />
            )
          );
  return {
    html,
    headTags: renderSeoHeadTags(route, origin),
    lang: meta.lang,
    dir: meta.dir,
    status: 200,
  };
}
