import { Link, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { Button, Result } from 'antd'

import { PortalLayout } from '@/components/PortalLayout'
import { ApplicationSuccessPage } from '@/pages/ApplicationSuccessPage'
import { ApplyPage } from '@/pages/ApplyPage'
import { NoticeDetailPage } from '@/pages/NoticeDetailPage'
import { NoticeListPage } from '@/pages/NoticeListPage'
import { PublishedResultsPage } from '@/pages/PublishedResultsPage'
import { parseJobListSearch } from '@/models/jobListSearch'

const rootRoute = createRootRoute({
  component: PortalLayout,
  notFoundComponent: () => (
    <Result
      status="404"
      title="Không tìm thấy trang"
      subTitle="Đường dẫn không tồn tại trên cổng tuyển dụng."
      extra={
        <Link to="/">
          <Button type="primary">Về trang tin tuyển dụng</Button>
        </Link>
      }
    />
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: parseJobListSearch,
  component: NoticeListPage,
})

const jobDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/jobs/$batchPositionId',
  component: NoticeDetailPage,
})

const resultsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/results',
  component: PublishedResultsPage,
})

const applyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/jobs/$batchPositionId/apply',
  component: ApplyPage,
})

const successRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/application-success',
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    trackingCode?: string
    submittedAt?: string
    batchPositionId?: string
    publicAccessToken?: string
    positionTitle?: string
    hospitalName?: string
    methodCode?: string
  } => ({
    trackingCode:
      typeof search.trackingCode === 'string' ? search.trackingCode : undefined,
    submittedAt:
      typeof search.submittedAt === 'string' ? search.submittedAt : undefined,
    batchPositionId:
      typeof search.batchPositionId === 'string'
        ? search.batchPositionId
        : undefined,
    publicAccessToken:
      typeof search.publicAccessToken === 'string'
        ? search.publicAccessToken
        : undefined,
    positionTitle:
      typeof search.positionTitle === 'string' ? search.positionTitle : undefined,
    hospitalName:
      typeof search.hospitalName === 'string' ? search.hospitalName : undefined,
    methodCode:
      typeof search.methodCode === 'string' ? search.methodCode : undefined,
  }),
  component: ApplicationSuccessPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  jobDetailRoute,
  applyRoute,
  successRoute,
  resultsRoute,
])

export const router = createRouter({
  routeTree,
  defaultPreload: false,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
