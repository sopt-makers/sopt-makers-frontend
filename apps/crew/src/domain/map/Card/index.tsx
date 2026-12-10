import { getCategoryLabel } from '@api/map/constant';
import { useDeleteMapMutation, useRecommendMapMutation } from '@api/map/mutation';
import type { mapData } from '@api/map/type';
import { useUserProfileQueryOption } from '@api/user/query';
import { useDisplay } from '@hook/useDisplay';
import { usePlatform } from '@hook/usePlatform';
import type { DialogOptionType } from '@sopt-makers/ui';
import { useDialog } from '@sopt-makers/ui';
import { useQuery } from '@tanstack/react-query';
import router from 'next/router';
import { useRef } from 'react';
import { styled } from 'stitches.config';

import { ampli } from '@/ampli';

import LinkModalContent from '../Filter/Modal/LinkModalContent';
import type { MapLinkKey } from '../Filter/Modal/type';
import DesktopMapCard from './DesktopMapCard';
import MobileMapCard from './MobileMapCard';

interface MapCardProps {
  mapData: mapData;
  selected?: boolean;
  onSelect: () => void;
}

const NAVER_MAP_APP_URL_PREFIX = 'nmap://';

const MapCard = ({ mapData, selected, onSelect }: MapCardProps) => {
  const { isMobile } = useDisplay();
  const { open, close } = useDialog();
  const { mutate: deleteMap } = useDeleteMapMutation();
  const { mutate: recommendMap } = useRecommendMapMutation();
  const { isMobileOS } = usePlatform();
  const { data: user } = useQuery(useUserProfileQueryOption());

  const selectedLinkRef = useRef<MapLinkKey | null>(null);
  const soptmapCategory = mapData.mapTags.map(getCategoryLabel).join(',');

  const handleRecommendClick = (mapId: number) => {
    ampli.clickSoptmapRecommend({
      place_id: mapId,
      soptmap_category: soptmapCategory,
      user_id: user?.id,
    });
    recommendMap(mapId);
  };

  const handleLinkSelect = (link: MapLinkKey | null) => {
    selectedLinkRef.current = link;
  };

  const handleOpenUrl = (url: string | null) => {
    if (!url) return;

    let targetUrl = url;

    if (!isMobileOS) {
      targetUrl = targetUrl.replace(NAVER_MAP_APP_URL_PREFIX, 'https://');
      window.open(targetUrl, '_blank');
      return;
    }

    window.location.href = targetUrl;
  };

  const handleLinkMove = () => {
    const selectedKey = selectedLinkRef.current;

    if (!selectedKey) {
      close();
      return;
    }

    handleOpenUrl(mapData[selectedKey]);
    close();
  };

  const handleDeleteModalOpen = () => {
    const dialogOption: DialogOptionType = {
      title: '등록한 장소를 삭제할까요?',
      description: '삭제 시 복구할 수 없습니다.',
      type: 'danger',
      typeOptions: {
        cancelButtonText: '취소',
        approveButtonText: '삭제하기',
        onApprove: () => {
          deleteMap(mapData.id);
          close();
        },
      },
    };
    open(dialogOption);
  };

  const handleEdit = () => {
    router.push(`/map/edit?id=${mapData.id}`);
  };

  const handleLinkModalOpen = () => {
    ampli.clickSoptmapLink({
      place_id: mapData.id,
      soptmap_category: soptmapCategory,
      link_type: 'place',
      user_id: user?.id,
    });

    const hasNaverLink = !!mapData.naverLink;
    const hasKakaoLink = !!mapData.kakaoLink;

    if (!hasNaverLink && !hasKakaoLink) {
      return;
    }

    selectedLinkRef.current = null;

    if (hasNaverLink !== hasKakaoLink) {
      handleOpenUrl(mapData.naverLink || mapData.kakaoLink);
      return;
    }

    const dialogOption: DialogOptionType = {
      title: '어떤 링크로 이동할까요?',
      description: <LinkModalContent onSelect={handleLinkSelect} />,
      type: 'default',
      typeOptions: {
        cancelButtonText: '취소',
        approveButtonText: '이동하기',
        onApprove: handleLinkMove,
      },
    };
    open(dialogOption);
  };

  const handleReservationClick = () => {
    ampli.clickSoptmapLink({
      place_id: mapData.id,
      soptmap_category: soptmapCategory,
      link_type: 'booking',
      user_id: user?.id,
    });
    handleOpenUrl(mapData.reservationLink);
  };

  return (
    <CardWrapper id={`map-place-${mapData.id}`}>
      {isMobile ? (
        <MobileMapCard
          mapData={mapData}
          selected={selected}
          onSelect={onSelect}
          onDelete={handleDeleteModalOpen}
          onEdit={handleEdit}
          onLinkClick={handleLinkModalOpen}
          onReservationClick={handleReservationClick}
          onRecommendClick={handleRecommendClick}
        />
      ) : (
        <DesktopMapCard
          mapData={mapData}
          selected={selected}
          onSelect={onSelect}
          onDelete={handleDeleteModalOpen}
          onEdit={handleEdit}
          onLinkClick={handleLinkModalOpen}
          onReservationClick={handleReservationClick}
          onRecommendClick={handleRecommendClick}
        />
      )}
    </CardWrapper>
  );
};

export default MapCard;

const CardWrapper = styled('li', {
  width: '100%',
});
